const Order = require("../models/Order");

// Create new order
exports.createOrder = async (req, res) => {
  try {
    const { serviceType, description, latitude, longitude, address } = req.body;
    
    // Generate unique order ID
    const orderId = 'ORD' + Date.now();
    
    const order = await Order.create({
      orderId,
      customerId: req.user._id,
      customerLocation: {
        latitude,
        longitude,
        address
      },
      serviceType,
      description
    });
    
    res.status(201).json({ 
      success: true,
      order,
      trackingUrl: `/track-customer.html?orderId=${orderId}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get order details
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate('customerId', 'name email')
      .populate('providerId', 'name email');
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update provider location
exports.updateLocation = async (req, res) => {
  try {
    const { orderId, latitude, longitude } = req.body;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    order.providerLocation = {
      latitude,
      longitude,
      lastUpdated: new Date()
    };
    
    await order.save();
    
    res.json({ success: true, message: "Location updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Accept order (for service provider)
exports.acceptOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    order.providerId = req.user._id;
    order.status = 'accepted';
    
    await order.save();
    
    res.json({ 
      success: true, 
      message: "Order accepted",
      trackingUrl: `/track-provider.html?orderId=${orderId}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update order status
exports.updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    order.status = status;
    await order.save();
    
    res.json({ success: true, message: "Status updated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all orders for logged in user
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 
      $or: [
        { customerId: req.user._id },
        { providerId: req.user._id }
      ]
    }).sort({ createdAt: -1 });
    
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
