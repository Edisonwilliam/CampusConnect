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

import { MarketplaceService } from './marketplace.service';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createImageMulterOptions } from '../common/upload.util';

@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get()
  findAll() {
    return this.marketplaceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.marketplaceService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('image', createImageMulterOptions()))
  create(
    @Body() createListingDto: CreateListingDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.marketplaceService.create(
      createListingDto,
      req.user.userId,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('image', createImageMulterOptions()))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateListingDto: UpdateListingDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.marketplaceService.update(
      id,
      updateListingDto,
      req.user.userId,
      req.user.role,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.marketplaceService.remove(
      id,
      req.user.userId,
      req.user.role,
    );
  }
}
