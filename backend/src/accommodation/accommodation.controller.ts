import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { AccommodationService } from './accommodation.service';
import { CreateAccommodationDto } from './dto/create-accommodation.dto';
import { UpdateAccommodationDto } from './dto/update-accommodation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createImageMulterOptions } from '../common/upload.util';

@Controller('accommodation')
export class AccommodationController {
  constructor(private readonly accommodationService: AccommodationService) {}

  @Get()
  findAll() {
    return this.accommodationService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.accommodationService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('image', createImageMulterOptions()))
  async create(
    @Body() createAccommodationDto: CreateAccommodationDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.accommodationService.create(
      createAccommodationDto,
      req.user.userId,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('image', createImageMulterOptions()))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccommodationDto: UpdateAccommodationDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.accommodationService.update(
      id,
      updateAccommodationDto,
      req.user.userId,
      req.user.role,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.accommodationService.remove(
      id,
      req.user.userId,
      req.user.role,
    );
  }
}
