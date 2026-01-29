import {
  Event,
  EventSeatConfig,
  Seat,
  EventCategory,
  sequelize,
} from "../models/index.js";
import { Op } from "sequelize";

// Create Event - Metadata ONLY (No Price)
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      organized_by,
      language,
      total_duration_minutes,
      event_category_id,
      venue,
      city,
      event_start_datetime,
      event_end_datetime,
      // image, // Handled by multer
      gallery,
      cast,
    } = req.body;

    // Get Image URL from Cloudinary (req.file)
    const image = req.file ? req.file.path : null;

    // Validation: Ensure no price is being passed implicitly or explicitly used
    // We strictly extract only metadata fields.

    // Parse JSON fields if they come as strings (Multipart/form-data sends everything as strings)
    let parsedGallery = gallery;
    if (typeof gallery === "string") {
      try {
        parsedGallery = JSON.parse(gallery);
      } catch (e) {
        parsedGallery = [];
      }
    }
    
    let parsedCast = cast;
    if (typeof cast === "string") {
      try {
        parsedCast = JSON.parse(cast);
      } catch (e) {
        parsedCast = [];
      }
    }

    const newEvent = await Event.create({
      title,
      description,
      organized_by,
      language,
      total_duration_minutes,
      event_category_id,
      venue,
      city,
      event_start_datetime,
      event_end_datetime,
      image,
      gallery: parsedGallery,
      cast: parsedCast,
      event_status: "ACTIVE",
    });

    res.status(201).json({
      message: "Event created successfully.",
      event: newEvent,
    });
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ message: "Server error creating event", error: error.message });
  }
};

// Update Event
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      organized_by,
      language,
      total_duration_minutes,
      event_category_id,
      venue,
      city,
      event_start_datetime,
      event_end_datetime,
      gallery, // JSON string
      cast,    // JSON string
    } = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Image: If new file uploaded, use it. Else keep existing.
    // req.file comes from multer
    let image = event.image;
    if (req.file) {
      image = req.file.path;
    }

    // Parse JSON fields
    let parsedGallery = event.gallery;
    if (gallery) {
        if (typeof gallery === "string") {
            try { parsedGallery = JSON.parse(gallery); } catch(e) { parsedGallery = []; }
        } else {
             parsedGallery = gallery; 
        }
    }

    let parsedCast = event.cast;
    if (cast) {
        if (typeof cast === "string") {
            try { parsedCast = JSON.parse(cast); } catch(e) { parsedCast = []; }
        } else {
            parsedCast = cast;
        }
    }

    // Update
    event.title = title || event.title;
    event.description = description || event.description;
    event.organized_by = organized_by || event.organized_by;
    event.language = language || event.language;
    event.total_duration_minutes = total_duration_minutes || event.total_duration_minutes;
    event.event_category_id = event_category_id || event.event_category_id;
    event.venue = venue || event.venue;
    event.city = city || event.city;
    event.event_start_datetime = event_start_datetime || event.event_start_datetime;
    event.event_end_datetime = event_end_datetime || event.event_end_datetime;
    event.image = image;
    event.gallery = parsedGallery;
    event.cast = parsedCast;

    await event.save();

    res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    console.error("Error updating event:", error);
    res.status(500).json({ message: "Server error updating event", error: error.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByPk(id);
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    await event.destroy(); // Cascades should handle dependencies if configured, but let's assume DB handles it or Sequelize
    
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Error deleting event:", error);
    res.status(500).json({ message: "Server error deleting event", error: error.message });
  }
};

// Get All Events
// Get All Events
export const getAllEvents = async (req, res) => {
  try {
    const { search, city, category, startDate, endDate, sortBy } = req.query;

    const whereClause = {
      event_status: "ACTIVE", // Only show active events by default
    };

    // Filter by Title (Search)
    if (search) {
      whereClause.title = { [Op.like]: `%${search}%` };
    }

    // Filter by City
    if (city) {
      whereClause.city = city;
    }

    // Filter by Date Range
    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter[Op.gte] = new Date(startDate);
      if (endDate) dateFilter[Op.lte] = new Date(endDate);
      whereClause.event_start_datetime = dateFilter;
    }

    // Filter by Category
    const categoryInclude = {
      model: EventCategory,
      attributes: ["event_category_name"],
    };
    if (category) {
      categoryInclude.where = { event_category_id: category };
    }

    // Sorting
    let orderClause = [["event_start_datetime", "ASC"]];
    if (sortBy === "dateDesc") {
      orderClause = [["event_start_datetime", "DESC"]];
    } else if (sortBy === "titleAsc") {
      orderClause = [["title", "ASC"]];
    }

    const events = await Event.findAll({
      where: whereClause,
      include: [categoryInclude],
      order: orderClause,
    });
    res.status(200).json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Error fetching events", error: error.message });
  }
};

// Get Event By ID
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByPk(id, {
      include: [{ model: EventCategory, attributes: ["event_category_name"] }],
    });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: "Error fetching event", error: error.message });
  }
};

// Get All Categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await EventCategory.findAll({
      attributes: ["event_category_id", "event_category_name"],
    });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: "Error fetching categories", error: error.message });
  }
};

// Generate Seats & Pricing
export const generateSeats = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { eventId } = req.params;
    const {
      total_rows,
      seats_per_row,
      vip_rows = 0,
      balcony_rows = 0,
      pricing, // { "VIP": 1000, "REGULAR": 500, "BALCONY": 300 }
    } = req.body;

    // Check if event exists
    const event = await Event.findByPk(eventId);
    if (!event) {
      await transaction.rollback();
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if seats already exist (simple check)
    const existingSeats = await Seat.count({ where: { event_id: eventId } });
    if (existingSeats > 0) {
      // For now, prevent overwriting. In future, implement clear & regenerate.
      await transaction.rollback();
      return res.status(400).json({ message: "Seats already generated for this event." });
    }

    // Save Config
    await EventSeatConfig.create(
      {
        event_id: eventId,
        total_rows,
        seats_per_row,
        vip_rows,
        balcony_rows,
      },
      { transaction }
    );

    const seatsToCreate = [];
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    // Generate Rows
    for (let r = 0; r < total_rows; r++) {
      // Determine Row Label (A, B, ..., Z, AA, AB...)
      // Simple logic for A-Z
      const rowLabel = alphabet[r] || `R${r + 1}`;

      // Logic: Regular (Front) -> Balcony (Middle) -> VIP (Back/Top)
      // Defined by count of Balcony and VIP rows from the END usually if explicitly counted?
      // User request: "regular then balcony then vip"
      
      // Let's interpret:
      // First X rows are REGULAR.
      // Next `balcony_rows` are BALCONY.
      // Last `vip_rows` are VIP.
      
      let type = "REGULAR";
      const v_rows = parseInt(vip_rows);
      const b_rows = parseInt(balcony_rows);
      const t_rows = parseInt(total_rows);
      
      // Calculate split points
      // We fill from bottom (Row 0) up to total.
      // If we assume VIP is at the very end (highest row numbers) and Balcony is before that.
      
      const startOfBalcony = t_rows - v_rows - b_rows;
      const startOfVip = t_rows - v_rows;
      
      if (r >= startOfVip) {
        type = "VIP";
      } else if (r >= startOfBalcony) {
        type = "BALCONY";
      } else {
        type = "REGULAR";
      }

      const price = pricing[type] || 0;

      for (let s = 1; s <= seats_per_row; s++) {
        seatsToCreate.push({
          event_id: eventId,
          seat_row: rowLabel,
          seat_number: s,
          seat_label: `${rowLabel}${s}`, // Explicitly setting it as we defined it in model
          seat_type: type,
          price: price, // THE PRICE IS HERE
          seat_status: "AVAILABLE",
        });
      }
    }

    // Bulk Create Seats
    await Seat.bulkCreate(seatsToCreate, { transaction });

    await transaction.commit();
    res.status(201).json({
      message: `Successfully generated ${seatsToCreate.length} seats.`,
      config: { total_rows, seats_per_row, vip_rows, balcony_rows },
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Error generating seats:", error);
    res.status(500).json({ message: "Error generating seats", error: error.message });
  }
};

// Get Seats for Event
export const getSeats = async (req, res) => {
  try {
    const { eventId } = req.params;
    const seats = await Seat.findAll({
      where: { event_id: eventId },
      order: [["seat_row", "ASC"], ["seat_number", "ASC"]],
    });
    
    res.status(200).json(seats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching seats", error: error.message });
  }
};
