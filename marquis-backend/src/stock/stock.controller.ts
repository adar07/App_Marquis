import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { StockService } from './stock.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateProduitDto, UpdateProduitDto } from './dto/produit.dto';
import { CreateMouvementStockDto } from './dto/mouvement-stock.dto';

@Controller('api/produits')
@UseGuards(AuthGuard, RolesGuard)
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  async findAll(
    @Query('categorie') categorieId?: string,
    @Query('search') search?: string,
    @Query('limit') limit?: number,
    @Query('page') page?: number,
  ) {
    return this.stockService.findAll({
      categorieId,
      search,
      limit: limit ? +limit : 50,
      page: page ? +page : 1,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.stockService.findOne(id);
  }

  @Get(':id/mouvements')
  async findMouvements(@Param('id') id: string) {
    return this.stockService.findMouvementsByProduit(id);
  }

  @Post()
  @Roles('admin', 'manager')
  async create(@Body() dto: CreateProduitDto) {
    return this.stockService.create(dto);
  }

  @Put(':id')
  @Roles('admin', 'manager')
  async update(@Param('id') id: string, @Body() dto: UpdateProduitDto) {
    return this.stockService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  async remove(@Param('id') id: string) {
    return this.stockService.remove(id);
  }

  @Post('mouvements')
  @Roles('admin', 'manager')
  async createMouvement(@Body() dto: CreateMouvementStockDto, @Request() req) {
    return this.stockService.createMouvement(dto, req.user.userId);
  }

  @Get('alertes')
  async getAlertes() {
    return this.stockService.getAlertes();
  }
}
