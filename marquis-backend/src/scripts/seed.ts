import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Utilisateur } from '../common/entities/utilisateur.entity';
import { Caisse } from '../caisse/entities/caisse.entity';
import { Categorie } from '../stock/entities/categorie.entity';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const utilisateurRepo = app.get('Repository<Utilisateur>');
  const caisseRepo = app.get('Repository<Caisse>');
  const categorieRepo = app.get('Repository<Categorie>');

  // Créer admin par défaut
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const adminExists = await utilisateurRepo.findOne({ where: { email: 'admin@marquis.sn' } });
  if (!adminExists) {
    await utilisateurRepo.save({
      nom: 'Administrateur',
      email: 'admin@marquis.sn',
      motDePasseHash: hashedPassword,
      role: 'admin',
      actif: true,
    });
    console.log('✅ Utilisateur admin créé: admin@marquis.sn / admin123');
  }

  // Créer caisses par défaut
  const caisse1Exists = await caisseRepo.findOne({ where: { nom: 'Caisse 1' } });
  if (!caisse1Exists) {
    await caisseRepo.save({
      nom: 'Caisse 1',
      emplacement: 'Accueil',
      actif: true,
    });
    console.log('✅ Caisse 1 créée');
  }

  // Créer catégories par défaut
  const categories = [
    { nom: 'Alimentation', description: 'Produits alimentaires', couleur: '#10B981' },
    { nom: 'Boissons', description: 'Boissons fraîches et chaudes', couleur: '#3B82F6' },
    { nom: 'Hygiène', description: 'Produits d\'hygiène', couleur: '#8B5CF6' },
    { nom: 'Entretien', description: 'Produits d\'entretien', couleur: '#F59E0B' },
  ];

  for (const cat of categories) {
    const exists = await categorieRepo.findOne({ where: { nom: cat.nom } });
    if (!exists) {
      await categorieRepo.save(cat);
      console.log(`✅ Catégorie ${cat.nom} créée`);
    }
  }

  await app.close();
  console.log('🎉 Seed terminé avec succès!');
}

bootstrap().catch(console.error);
