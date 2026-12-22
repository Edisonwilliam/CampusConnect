import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { assertValidImageBuffer } from '../common/upload.util';

@Injectable()
export class CloudinaryService {
  constructor(@Inject('CLOUDINARY') private readonly cloudinaryInstance: any) {}

  async uploadImage(
    file: Express.Multer.File,
    folder: string = 'campusconnect',
  ): Promise<{ url: string; publicId: string }> {
    assertValidImageBuffer(file);

    try {
      const result = await new Promise<any>((resolve, reject) => {
        const stream = this.cloudinaryInstance.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
          },
          (error: any, res: any) => {
            if (error) {
              reject(error);
            } else if (res?.secure_url && res?.public_id) {
              resolve(res);
            } else {
              reject(new Error('Image provider returned an empty response'));
            }
          },
        );

        stream.end(file.buffer);
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Image upload failed. Please try again.');
    }
  }

  async deleteImage(publicId?: string | null): Promise<void> {
    if (!publicId) return;
    try {
      await this.cloudinaryInstance.uploader.destroy(publicId);
    } catch {
      // Avoid failing request cleanup when remote media was already removed
    }
  }
}
