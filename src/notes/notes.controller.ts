import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { NotesService } from './notes.service';

import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth/jwt-auth.guard';

@Controller('notes')
@UseGuards(JwtAuthGuard)
export class NotesController {
  constructor(
    private readonly notesService: NotesService,
  ) {}

  @Post()
  create(
    @Req() req: any,
    @Body() dto: CreateNoteDto,
  ) {
    return this.notesService.create(
      req.user.id,
      dto,
    );
  }

  @Get()
findAll(
  @Req() req,
  @Query('page') page = 1,
  @Query('limit') limit = 10,
  @Query('search') search = '',
) {
  return this.notesService.findAll(
    req.user.id,
    Number(page),
    Number(limit),
    search,
  )
}

  @Get(':id')
  findOne(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.notesService.findOne(
      id,
      req.user.id,
    );
  }

  @Patch(':id')
  update(
    @Req() req: any,

    @Param('id')
    id: string,

    @Body()
    dto: UpdateNoteDto,
  ) {
    return this.notesService.update(
      id,
      req.user.id,
      dto,
    );
  }

  @Delete(':id')
  remove(
    @Req() req: any,

    @Param('id')
    id: string,
  ) {
    return this.notesService.remove(
      id,
      req.user.id,
    );
  }
}