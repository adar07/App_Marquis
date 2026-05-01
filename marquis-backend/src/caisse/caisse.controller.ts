import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CaisseService } from './caisse.service';
import { OuvrirSessionDto, CloturerSessionDto } from './dto/session.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('api/sessions')
@UseGuards(AuthGuard, RolesGuard)
export class CaisseController {
  constructor(private caisseService: CaisseService) {}

  @Post()
  async ouvrirSession(@Body() dto: OuvrirSessionDto, @Request() req) {
    return this.caisseService.ouvrirSession(
      dto.caisse_id,
      req.user.sub,
      dto.fond_ouverture,
    );
  }

  @Put(':id/cloture')
  async cloturerSession(
    @Param('id') id: string,
    @Body() dto: CloturerSessionDto,
  ) {
    return this.caisseService.cloturerSession(id, dto);
  }

  @Get('actives')
  async getSessionsActives(@Request() req) {
    return this.caisseService.getSessionsActives(req.user.sub);
  }

  @Get(':id/rapport')
  async getRapport(@Param('id') id: string) {
    return this.caisseService.getRapport(id);
  }

  @Get()
  @Roles('admin', 'manager')
  async getAllSessions(@Query() filters: any) {
    return this.caisseService.getAllSessions(filters);
  }

  @Get(':id')
  async getSessionById(@Param('id') id: string) {
    return this.caisseService.getSessionById(id);
  }
}
