import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Search, Package, ClipboardList, Truck, CheckCircle2, 
  MapPin, ChevronRight
} from 'lucide-react';
import { Order, OrderItemFulfillment } from '../types';

interface OrderTrackerProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  prefilledOrderId?: string;
}

export default function OrderTracker({ 
  isOpen, 
  onClose, 
  orders, 
  prefilledOrderId = '' 
}: OrderTrackerProps) {
  const [searchId, setSearchId] = useState(prefilledOrderId);
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle prefilled or external order ID updates
  useEffect(() => {
    if (prefilledOrderId) {
      setSearchId(prefilledOrderId);
      handleTrack(prefilledOrderId);
    } else {
      // If modal is opened fresh and there are orders, pre-select the most recent one for user convenience
      if (orders.length > 0 && !trackedOrder) {
        setTrackedOrder(orders[0]);
        setSearchId(orders[0].id);
      }
    }
  }, [prefilledOrderId, orders]);

  const handleTrack = (idToSearch: string) => {
    const cleanId = idToSearch.trim().toUpperCase();
    if (!cleanId) {
      setErrorMsg('Please enter an Order ID.');
      setTrackedOrder(null);
      setHasSearched(true);
      return;
    }

    // Try finding order
    const found = orders.find(
      o => o.id.toUpperCase() === cleanId || 
           o.id.toUpperCase().replace('NEO-', '') === cleanId
    );

    if (found) {
      setTrackedOrder(found);
      setErrorMsg('');
    } else {
      setTrackedOrder(null);
      setErrorMsg(`No active shipment found for ID "${cleanId}".`);
    }
    setHasSearched(true);
  };

  const handleSuggestionClick = (id: string) => {
    setSearchId(id);
    handleTrack(id);
  };

  // Maps order item fulfillment statuses to visual steps
  const getStatusStep = (status: OrderItemFulfillment['status']): number => {
    switch (status) {
      case 'Pending': return 0; // Ordered
      case 'Preparing': return 1; // Processing
      case 'Dispatched': return 2; // Shipped
      case 'Delivered': return 3; // Delivered
      default: return 0;
    }
  };

  const steps = [
    { title: 'Ordered', desc: 'Order Placed', icon: ClipboardList },
    { title: 'Processing', desc: 'Preparing Drop', icon: Package },
    { title: 'Shipped', desc: 'In Transit', icon: Truck },
    { title: 'Delivered', desc: 'Received', icon: CheckCircle2 }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[100] backdrop-blur-sm"
            id="tracker-backdrop"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed inset-x-4 bottom-4 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 max-w-2xl w-full bg-white border border-zinc-100 rounded-3xl shadow-2xl z-[101] overflow-hidden flex flex-col max-h-[90vh] md:max-h-[85vh]"
            id="order-tracker-modal"
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-black text-white rounded-xl">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-sans font-black text-sm uppercase tracking-wider text-black">Live Order Tracking</h2>
                  <p className="text-[10px] font-sans uppercase tracking-widest text-zinc-400 mt-0.5 font-bold">Real-time Delivery Pipeline</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-black transition"
                aria-label="Close modal"
                id="tracker-close-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-grow">
              
              {/* Search Bar Input */}
              <div className="space-y-2">
                <label className="text-[10px] font-sans uppercase tracking-wider text-zinc-400 font-extrabold block">
                  Enter shipment tracking number or Order ID
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="e.g. NEO-ORD-845210"
                      value={searchId}
                      onChange={(e) => setSearchId(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleTrack(searchId)}
                      className="w-full bg-zinc-50 hover:bg-zinc-100/70 focus:bg-white border border-zinc-200 focus:border-black rounded-full py-3.5 pl-10 pr-4 text-xs font-sans font-semibold uppercase tracking-wider text-black focus:outline-none transition-all"
                      id="tracker-search-input"
                    />
                  </div>
                  <button
                    onClick={() => handleTrack(searchId)}
                    className="bg-black text-white hover:bg-zinc-800 font-sans font-black text-xs uppercase tracking-wider px-6 py-3.5 rounded-full transition duration-300 flex items-center gap-1 shrink-0"
                    id="tracker-submit-btn"
                  >
                    Track
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Suggestions Chips for Easy Demo Testing */}
              <div className="p-4 bg-zinc-50/50 border border-zinc-100 rounded-2xl space-y-2.5">
                <span className="text-[9px] font-sans uppercase tracking-wider text-zinc-400 font-extrabold block">
                  Quick Select Trackable Orders ({orders.length})
                </span>
                {orders.length === 0 ? (
                  <p className="text-[11px] text-zinc-400 font-sans italic">
                    No orders placed yet. Place an order on checkout to see it here!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {orders.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => handleSuggestionClick(o.id)}
                        className={`text-[10px] font-sans font-bold px-3 py-1.5 rounded-full transition-all border ${
                          trackedOrder?.id === o.id
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-zinc-600 border-zinc-200 hover:border-black'
                        }`}
                        id={`track-sug-${o.id}`}
                      >
                        {o.id}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Tracking Result View */}
              <AnimatePresence mode="wait">
                {trackedOrder ? (
                  <motion.div
                    key={trackedOrder.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                    id="tracker-result-panel"
                  >
                    {/* Order Meta Info */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 border border-zinc-100 rounded-2xl bg-zinc-50/50 text-xs">
                      <div>
                        <span className="text-[9px] font-sans text-zinc-400 uppercase tracking-wider block font-bold">Shipment Status</span>
                        <span className="font-sans font-extrabold text-orange-600 uppercase mt-0.5 inline-block">
                          {trackedOrder.fulfillmentStatuses && trackedOrder.fulfillmentStatuses.length > 0 
                            ? trackedOrder.fulfillmentStatuses[0].status === 'Pending' ? 'ORDERED'
                              : trackedOrder.fulfillmentStatuses[0].status === 'Preparing' ? 'PROCESSING'
                              : trackedOrder.fulfillmentStatuses[0].status === 'Dispatched' ? 'SHIPPED'
                              : 'DELIVERED'
                            : 'ORDERED'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] font-sans text-zinc-400 uppercase tracking-wider block font-bold">Estimated Date</span>
                        <span className="font-sans font-extrabold text-black mt-0.5 block">{trackedOrder.date}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-sans text-zinc-400 uppercase tracking-wider block font-bold">Total Cost</span>
                        <span className="font-sans font-extrabold text-black mt-0.5 block">GH₵{trackedOrder.total.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-sans text-zinc-400 uppercase tracking-wider block font-bold">Carrier Partner</span>
                        <span className="font-sans font-extrabold text-black mt-0.5 block">NEO.POST Ground</span>
                      </div>
                    </div>

                    {/* ITEM FULFILLMENT PROGRESS TIMELINES */}
                    <div className="space-y-5">
                      <h3 className="text-[10px] font-sans uppercase tracking-wider text-zinc-400 font-extrabold">
                        Shipment Timeline per Item
                      </h3>

                      {trackedOrder.items.map((item) => {
                        // Find matching fulfillment status
                        const fulfillStatusObj = trackedOrder.fulfillmentStatuses?.find(
                          s => s.productId === item.product.id && 
                               s.size === item.selectedSize && 
                               s.colorName === item.selectedColor.name
                        );
                        
                        const statusVal = fulfillStatusObj ? fulfillStatusObj.status : 'Pending';
                        const currentStepIndex = getStatusStep(statusVal);

                        return (
                          <div 
                            key={`${item.product.id}-${item.selectedSize}-${item.selectedColor.name}`} 
                            className="p-5 border border-zinc-100 rounded-2xl space-y-5"
                          >
                            {/* Product Item Summary */}
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-14 bg-zinc-50 border border-zinc-100 rounded-xl overflow-hidden shrink-0">
                                <img 
                                  src={item.product.images[0]} 
                                  alt={item.product.name} 
                                  className="w-full h-full object-cover" 
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="min-w-0 flex-grow">
                                <span className="text-[9px] font-sans font-extrabold tracking-wider text-zinc-400 uppercase block">
                                  {item.product.vendorName || 'NEO.GRAIL'}
                                </span>
                                <h4 className="font-sans font-bold text-xs uppercase text-zinc-900 truncate">
                                  {item.product.name}
                                </h4>
                                <div className="flex gap-2 mt-0.5 text-[10px] font-sans font-semibold text-zinc-400 uppercase">
                                  <span>SIZE: {item.selectedSize}</span>
                                  <span>•</span>
                                  <span>QTY: {item.quantity}</span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    COLOR: 
                                    <span 
                                      className="inline-block w-2.5 h-2.5 rounded-full border border-zinc-200" 
                                      style={{ backgroundColor: item.selectedColor.value }}
                                    />
                                    {item.selectedColor.name}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-xs font-sans font-extrabold text-black">GH₵{item.product.price}</span>
                              </div>
                            </div>

                            {/* Shipment Status Progress Bar */}
                            <div className="relative pt-2 pb-1">
                              
                              {/* Background Connector Bar */}
                              <div className="absolute top-7 left-3.5 right-3.5 h-[3px] bg-zinc-100 -translate-y-1/2 rounded-full" />

                              {/* Completed Active Connector Bar */}
                              <div 
                                className="absolute top-7 left-3.5 h-[3px] bg-black -translate-y-1/2 rounded-full transition-all duration-700 ease-out" 
                                style={{ 
                                  width: `${(currentStepIndex / (steps.length - 1)) * 100}%`,
                                  maxWidth: 'calc(100% - 28px)'
                                }}
                              />

                              {/* Progress Nodes */}
                              <div className="relative flex justify-between">
                                {steps.map((step, sIdx) => {
                                  const StepIcon = step.icon;
                                  const isCompleted = sIdx < currentStepIndex;
                                  const isActive = sIdx === currentStepIndex;

                                  return (
                                    <div 
                                      key={step.title} 
                                      className="flex flex-col items-center text-center z-10 w-20"
                                    >
                                      {/* Node Circle */}
                                      <motion.div
                                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
                                          isCompleted 
                                            ? 'bg-black border-black text-white' 
                                            : isActive 
                                            ? 'bg-white border-black text-black shadow-md ring-4 ring-zinc-50' 
                                            : 'bg-white border-zinc-100 text-zinc-300'
                                        }`}
                                      >
                                        {isCompleted ? (
                                          <CheckCircle2 className="w-4 h-4 fill-white text-black" />
                                        ) : (
                                          <StepIcon className="w-4 h-4" />
                                        )}
                                      </motion.div>

                                      {/* Node Info */}
                                      <span className={`text-[10px] font-sans font-extrabold uppercase tracking-wide mt-2.5 ${
                                        isActive ? 'text-black font-black' : isCompleted ? 'text-zinc-800' : 'text-zinc-400'
                                      }`}>
                                        {step.title}
                                      </span>
                                      <span className="text-[8px] font-sans text-zinc-400 font-extrabold uppercase mt-0.5 tracking-wider leading-none">
                                        {isActive ? 'Active' : isCompleted ? 'Passed' : 'Pending'}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>

                    {/* Delivery Destination Detail */}
                    <div className="p-4 border border-zinc-100 rounded-2xl space-y-3">
                      <div className="flex items-center gap-2 text-[10px] font-sans text-zinc-400 uppercase tracking-wider font-extrabold">
                        <MapPin className="w-4 h-4 text-black" />
                        <span>Destination Details</span>
                      </div>
                      <div className="font-sans text-xs text-zinc-600 leading-relaxed pl-6 font-medium">
                        <p className="font-extrabold text-black uppercase">{trackedOrder.shipping.fullName}</p>
                        <p className="mt-0.5">{trackedOrder.shipping.address}</p>
                        <p>{trackedOrder.shipping.city}, {trackedOrder.shipping.postalCode}, {trackedOrder.shipping.country}</p>
                        <p className="mt-1 font-sans font-bold text-[10px] text-zinc-400">{trackedOrder.shipping.phone}</p>
                      </div>
                    </div>

                  </motion.div>
                ) : hasSearched ? (
                  <motion.div
                    key="no-result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-8 border border-red-50 bg-red-50/10 text-center rounded-2xl"
                    id="tracker-no-result"
                  >
                    <p className="text-xs font-sans text-red-600 font-extrabold uppercase tracking-wide">
                      {errorMsg}
                    </p>
                    <p className="text-[11px] font-sans text-zinc-400 mt-2 max-w-sm mx-auto font-medium">
                      Please double-check your Order ID spacing and formatting. Brand collections must match valid warehouse codes.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="initial-help"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-10 border border-dashed border-zinc-200 text-center rounded-3xl text-zinc-400 space-y-3"
                    id="tracker-initial-state"
                  >
                    <Package className="w-10 h-10 text-zinc-300 mx-auto" />
                    <div>
                      <p className="text-xs font-sans text-black font-extrabold uppercase tracking-wide">
                        READY TO TRANSMIT
                      </p>
                      <p className="text-[11px] font-sans text-zinc-400 mt-2 max-w-sm mx-auto font-medium">
                        Enter a valid tracking ID code above or select one from the quick suggestions to visualize live fulfillment and transit progress.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* Modal Footer / Helpful Hint */}
            <div className="p-4 border-t border-zinc-100 bg-zinc-50/30 text-center text-[10px] font-sans text-zinc-400 uppercase tracking-widest flex justify-between items-center px-6 font-bold">
              <span>Carrier Code: NEO_POST</span>
              <span>Secure Encrypted Session</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
