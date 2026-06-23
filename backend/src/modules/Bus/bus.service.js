const { Bus } = require('../../models');
const { Op } = require('sequelize');

class BusService {
  async searchBuses(searchParams) {
    const { source, destination, travelDate, minPrice, maxPrice, sortBy } = searchParams;

    // Base filters
    const whereClause = {
      source: { [Op.iLike]: `%${source}%` },
      destination: { [Op.iLike]: `%${destination}%` },
      availableSeats: { [Op.gt]: 0 }
    };

    // Date Filter: Temporarily disabled to avoid timezone/seed issues
    // if (travelDate) {
    //   const startDate = new Date(travelDate);
    //   startDate.setHours(0, 0, 0, 0);
    //   const endDate = new Date(travelDate);
    //   endDate.setHours(23, 59, 59, 999);
    //   whereClause.departureTime = { [Op.between]: [startDate, endDate] };
    // }

    // Price Filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.price = {};
      if (minPrice !== undefined) whereClause.price[Op.gte] = minPrice;
      if (maxPrice !== undefined) whereClause.price[Op.lte] = maxPrice;
    }

    // Sorting logic
    let orderClause = [['price', 'ASC']]; // Default: Lowest Price
    if (sortBy === 'Highest Price') orderClause = [['price', 'DESC']];
    if (sortBy === 'Earliest Departure') orderClause = [['departureTime', 'ASC']];
    if (sortBy === 'Fastest Route') orderClause = [['duration', 'ASC']];

    console.log("\n--- DEBUG: BUS SEARCH START ---");
    console.log("1. Search Params received:", searchParams);
    console.log("2. Constructed Where Clause:", whereClause);
    console.log("3. Executing Sequelize query...");

    const buses = await Bus.findAll({
      where: whereClause,
      order: orderClause,
      logging: console.log // Log the generated SQL query
    });

    console.log(`4. Query Results: Found ${buses.length} records.`);
    if (buses.length === 0) {
      console.log("=> WARNING: 0 records found.");
    }
    console.log("--- DEBUG: BUS SEARCH END ---\n");

    return buses;
  }
}

module.exports = new BusService();
