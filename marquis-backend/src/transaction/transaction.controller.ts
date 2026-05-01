import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto, AnnulerTransactionDto } from './dto/transaction.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('api/transactions')
@UseGuards(AuthGuard, RolesGuard)
export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  @Post()
  async create(@Body() dto: CreateTransactionDto, @Request() req) {
    return this.transactionService.create(dto, req.user.sub);
  }

  @Put(':id/annuler')
  @Roles('admin', 'manager')
  async annuler(
    @Param('id') id: string,
    @Body() dto: AnnulerTransactionDto,
  ) {
    return this.transactionService.annuler(id, dto.raison);
  }

  @Get()
  async getAll(@Query() filters: any) {
    return this.transactionService.getAll(filters);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.transactionService.getById(id);
  }

  @Get(':id/ticket')
  async getTicket(@Param('id') id: string) {
    return this.transactionService.getTicket(id);
  }
}
