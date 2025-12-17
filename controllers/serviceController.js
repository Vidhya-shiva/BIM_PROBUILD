// controllers/serviceController.js
import Service from "../models/Service.js";

export const addService = async (req, res) => {
  try {
    const { title, sections } = req.body;

    if (!title || !sections) {
      return res.status(400).json({ success: false, message: "Title and sections are required." });
    }

    let parsedSections;
    try {
      parsedSections = JSON.parse(sections);
    } catch (error) {
      return res.status(400).json({ success: false, message: "Invalid sections format." });
    }

    // Group uploaded files by their fieldname for easy access
    const filesMap = {};
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        filesMap[file.fieldname] = file.filename;
      });
    }

    // Attach filenames to the correct sections/cards
    const updatedSections = parsedSections.map((section, index) => {
      const newSection = { ...section };

      // Attach main section image/icon
      if (filesMap[`image_${index}`]) {
        newSection.image = filesMap[`image_${index}`];
      }
      if (filesMap[`icon_${index}`]) {
        newSection.icon = filesMap[`icon_${index}`];
      }

      // Attach card icons
      if (newSection.cards && newSection.cards.length > 0) {
        newSection.cards = newSection.cards.map((card, cardIndex) => {
          const newCard = { ...card };
          const cardIconField = `card_${index}_${cardIndex}_icon`;
          if (filesMap[cardIconField]) {
            newCard.icon = filesMap[cardIconField];
          }
          return newCard;
        });
      }

      // Clean up temporary file objects from frontend state
      delete newSection.imageFile;
      delete newSection.iconFile;
      if (newSection.cards) {
        newSection.cards.forEach(card => delete card.iconFile);
      }

      return newSection;
    });

    const newService = await Service.create({
      title,
      contents: updatedSections, // The model expects 'contents'
    });

    res.status(201).json({ success: true, data: newService });
  } catch (error) {
    console.error("Add Service Error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: "Validation Error", details: messages });
    }

    res.status(500).json({ success: false, message: "Server Error", details: error.message });
  }
};

export const updateService = async (req, res) => {
  try {
    const { title, sections } = req.body;
    const { id } = req.params;

    if (!title || !sections) {
      return res.status(400).json({ success: false, message: "Title and sections are required." });
    }

    let parsedSections;
    try {
      parsedSections = JSON.parse(sections);
    } catch (error) {
      return res.status(400).json({ success: false, message: "Invalid sections format." });
    }

    // Group uploaded files by their fieldname for easy access
    const filesMap = {};
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        filesMap[file.fieldname] = file.filename;
      });
    }

    // Attach filenames to the correct sections/cards
    const updatedSections = parsedSections.map((section, index) => {
      const newSection = { ...section };

      // Attach main section image/icon
      if (filesMap[`image_${index}`]) {
        newSection.image = filesMap[`image_${index}`];
      }
      if (filesMap[`icon_${index}`]) {
        newSection.icon = filesMap[`icon_${index}`];
      }

      // Attach card icons
      if (newSection.cards && newSection.cards.length > 0) {
        newSection.cards = newSection.cards.map((card, cardIndex) => {
          const newCard = { ...card };
          const cardIconField = `card_${index}_${cardIndex}_icon`;
          if (filesMap[cardIconField]) {
            newCard.icon = filesMap[cardIconField];
          }
          return newCard;
        });
      }

      // Clean up temporary file objects from frontend state
      delete newSection.imageFile;
      delete newSection.iconFile;
      if (newSection.cards) {
        newSection.cards.forEach(card => delete card.iconFile);
      }

      return newSection;
    });

    const updatedService = await Service.findByIdAndUpdate(
      id,
      {
        title,
        contents: updatedSections,
      },
      { new: true, runValidators: true }
    );

    if (!updatedService) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    res.status(200).json({ success: true, data: updatedService });
  } catch (error) {
    console.error("Update Service Error:", error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: "Validation Error", details: messages });
    }

    res.status(500).json({ success: false, message: "Server Error", details: error.message });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('=== DELETE SERVICE REQUEST ===');
    console.log('Service ID:', id);
    
    // Validate ObjectId format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('Invalid ID format');
      return res.status(400).json({ 
        success: false, 
        message: "Invalid service ID format" 
      });
    }
    
    // Find and delete the service
    const service = await Service.findByIdAndDelete(id);
    
    if (!service) {
      console.log('Service not found');
      return res.status(404).json({ 
        success: false, 
        message: "Service not found" 
      });
    }
    
    console.log('Service deleted successfully:', service.title);
    console.log('=== DELETE SUCCESSFUL ===');
    
    res.status(200).json({ 
      success: true, 
      message: "Service deleted successfully",
      deletedService: {
        id: service._id,
        title: service.title
      }
    });
  } catch (error) {
    console.error("=== DELETE SERVICE ERROR ===");
    console.error("Error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while deleting service",
      error: error.message 
    });
  }
};

export const getServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    console.error("Get Services Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }

    res.status(200).json(service);
  } catch (error) {
    console.error("Get Service By ID Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};