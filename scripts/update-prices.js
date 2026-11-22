const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  const list = await prisma.parcel.findMany();
  for (const item of list) {
    const rate =
      item.landUse === 'Commercial'
        ? 3500000
        : item.landUse === 'Industrial'
        ? 2800000
        : item.landUse === 'Residential'
        ? 2200000
        : 1600000;
    const price = Math.round(item.area * rate);
    const guidance = Math.round(rate * 0.85);

    await prisma.parcel.update({
      where: { id: item.id },
      data: {
        currentPrice: price,
        ratePerAcre: rate,
        guidanceValue: guidance,
      },
    });
  }
  console.log('Successfully updated ' + list.length + ' parcels with current prices in DB.');

  // Also update data/geojson/parcels.geojson
  const geojsonPath = path.join(__dirname, '..', 'data', 'geojson', 'parcels.geojson');
  if (fs.existsSync(geojsonPath)) {
    const raw = fs.readFileSync(geojsonPath, 'utf8');
    const geo = JSON.parse(raw);
    for (const f of geo.features) {
      const p = f.properties || {};
      const rate =
        p.landUse === 'Commercial'
          ? 3500000
          : p.landUse === 'Industrial'
          ? 2800000
          : p.landUse === 'Residential'
          ? 2200000
          : 1600000;
      const area = p.area || 1.5;
      p.ratePerAcre = rate;
      p.currentPrice = Math.round(area * rate);
      p.guidanceValue = Math.round(rate * 0.85);
    }
    fs.writeFileSync(geojsonPath, JSON.stringify(geo, null, 2), 'utf8');
    console.log('Successfully updated parcels.geojson with currentPrice and ratePerAcre.');
  }
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
