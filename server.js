const express = require('express');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('API plantes en cours de fonctionnement');
});

app.get('/plants', async (req, res) => {
  try {
    const plants = await db('plants')
      .leftJoin('categories', 'plants.category_id', 'categories.id')
      .select(
        'plants.id',
        'plants.name',
        'plants.species',
        'plants.sunlight',
        'plants.watering',
        'plants.pet_friendly',
        'plants.height_cm',
        'plants.category_id',
        'categories.label as category_name'
      );

    res.json(plants);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des plantes' });
  }
});

app.get('/plants/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const plant = await db('plants')
      .leftJoin('categories', 'plants.category_id', 'categories.id')
      .select(
        'plants.id',
        'plants.name',
        'plants.species',
        'plants.sunlight',
        'plants.watering',
        'plants.pet_friendly',
        'plants.height_cm',
        'plants.category_id',
        'categories.label as category_name'
      )
      .where('plants.id', id)
      .first();

    if (!plant) {
      return res.status(404).json({ message: 'Plante non trouvée' });
    }

    res.json(plant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération de la plante' });
  }
});

app.get('/categories', async (req, res) => {
  try {
    const categories = await db('categories').select('*');
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des catégories' });
  }
});

app.get('/categories/:id/plants', async (req, res) => {
  try {
    const { id } = req.params;

    const category = await db('categories')
      .where('id', id)
      .first();

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée' });
    }

    const plants = await db('plants')
      .leftJoin('categories', 'plants.category_id', 'categories.id')
      .select(
        'plants.id',
        'plants.name',
        'plants.species',
        'plants.sunlight',
        'plants.watering',
        'plants.pet_friendly',
        'plants.height_cm',
        'plants.category_id',
        'categories.label as category_name'
      )
      .where('plants.category_id', id);

    res.json(plants);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des plantes de la catégorie' });
  }
});

app.post('/plants', async (req, res) => {
  try {
    const {
      name,
      species,
      sunlight,
      watering,
      pet_friendly,
      height_cm,
      category_id
    } = req.body;

    if (
      !name ||
      !species ||
      !sunlight ||
      !watering ||
      pet_friendly === undefined ||
      !height_cm ||
      !category_id
    ) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
    }

    const category = await db('categories')
      .where('id', category_id)
      .first();

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée' });
    }

    const insertedPlant = await db('plants').insert({
      name,
      species,
      sunlight,
      watering,
      pet_friendly,
      height_cm,
      category_id
    });

    res.status(201).json({
      message: 'Plante ajoutée avec succès',
      plantId: insertedPlant[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors de l’ajout de la plante' });
  }
});

app.delete('/plants/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const plant = await db('plants')
      .where('id', id)
      .first();

    if (!plant) {
      return res.status(404).json({ message: 'Plante non trouvée' });
    }

    await db('plants')
      .where('id', id)
      .del();

    res.json({ message: 'Plante supprimée avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la plante' });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});