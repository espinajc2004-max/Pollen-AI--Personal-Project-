import { Module } from '@nestjs/common';
import { PracticesModule } from '../practices/practices.module.js';
import { CategoriesController } from './controllers/categories.controller.js';
import { NoteSummaryController } from './controllers/note-summary.controller.js';
import { NotebooksController } from './controllers/notebooks.controller.js';
import { NotesController } from './controllers/notes.controller.js';
import { CategoriesService } from './services/categories.service.js';
import { NotebooksService } from './services/notebooks.service.js';
import { NotesService } from './services/notes.service.js';

@Module({
  imports: [PracticesModule],
  controllers: [CategoriesController, NotebooksController, NoteSummaryController, NotesController],
  providers: [CategoriesService, NotebooksService, NotesService],
})
export class NotesModule {}
