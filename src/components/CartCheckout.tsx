import React, { useState, useEffect } from 'react';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, Lock, CreditCard, Truck, Check, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, ShippingDetails, PaymentDetails, Order, SavedPaymentMethod } from '../types';

interface CartCheckoutProps {
  cart: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  setView: (view: 'home' | 'shop' | 'cart-checkout') => void;
  onPlaceOrder?: (order: Order) => void;
  onTrackOrder?: (orderId: string) => void;
  savedPaymentMethods?: SavedPaymentMethod[];
  onSavePaymentMethod?: (method: PaymentDetails) => void;
}

export default function CartCheckout({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  setView,
  onPlaceOrder,
  onTrackOrder,
  savedPaymentMethods = [],
  onSavePaymentMethod,
}: CartCheckoutProps) {
  // Steps: 'cart' | 'shipping' | 'payment' | 'success'
  const [step, setStep] = useState<'cart' | 'shipping' | 'payment' | 'success'>('cart');

  // Form states
  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'United States',
    phone: '',
  });

  const [payment, setPayment] = useState<PaymentDetails>({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  const [useSavedCard, setUseSavedCard] = useState<boolean>(() => {
    const defaultCard = savedPaymentMethods.find(c => c.isDefault) || savedPaymentMethods[0];
    return !!defaultCard;
  });
  const [selectedCardId, setSelectedCardId] = useState<string>(() => {
    const defaultCard = savedPaymentMethods.find(c => c.isDefault) || savedPaymentMethods[0];
    return defaultCard?.id || '';
  });
  const [saveNewCard, setSaveNewCard] = useState<boolean>(false);

  useEffect(() => {
    if (useSavedCard && savedPaymentMethods.length > 0) {
      const card = savedPaymentMethods.find(c => c.id === selectedCardId) || savedPaymentMethods[0];
      if (card) {
        setPayment({
          cardNumber: card.cardNumber,
          cardName: card.cardName,
          expiryDate: card.expiryDate,
          cvv: card.cvv
        });
      }
    }
  }, [useSavedCard, selectedCardId, savedPaymentMethods]);

  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Paystack states
  const [paymentGateway, setPaymentGateway] = useState<'stripe' | 'paystack'>('stripe');
  const [paystackReference, setPaystackReference] = useState<string | null>(null);
  const [showPaystackSimulation, setShowPaystackSimulation] = useState(false);
  const [paystackSimulatedAmount, setPaystackSimulatedAmount] = useState<number>(0);
  const [paystackCheckingStatus, setPaystackCheckingStatus] = useState(false);
  const [showPaystackSuccessModal, setShowPaystackSuccessModal] = useState<boolean>(false);
  const [paystackSuccessOrderId, setPaystackSuccessOrderId] = useState<string>('');

  // Financial metrics
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingCost = subtotal > 200 || subtotal === 0 ? 0 : 15;
  const grandTotal = subtotal + shippingCost;

  const handleQtyChange = (index: number, quantity: number) => {
    if (quantity < 1) return;
    onUpdateQuantity(index, quantity);
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipping.fullName || !shipping.email || !shipping.address || !shipping.city || !shipping.postalCode) {
      alert("Please complete all shipping details.");
      return;
    }
    setStep('payment');
  };

  const completePaystackOrder = (orderId: string) => {
    const initialFulfillments = cart.map(item => ({
      productId: item.product.id,
      size: item.selectedSize,
      colorName: item.selectedColor.name,
      status: 'Pending' as const
    }));

    const mockOrder: Order = {
      id: orderId,
      items: [...cart],
      shipping: { ...shipping },
      subtotal,
      shippingCost,
      total: grandTotal,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      fulfillmentStatuses: initialFulfillments
    };

    setPlacedOrder(mockOrder);
    if (onPlaceOrder) {
      onPlaceOrder(mockOrder);
    }
    setPaystackSuccessOrderId(orderId);
    setShowPaystackSuccessModal(true);
    setStep('success');
    onClearCart();
  };

  const handleVerifyPaystack = async (ref: string, ordId: string) => {
    setPaystackCheckingStatus(true);
    setPaymentError(null);
    try {
      const response = await fetch(`/api/paystack/verify/${ref}`);
      const data = await response.json();
      if (response.ok && data.status === 'success') {
        setShowPaystackSimulation(false);
        completePaystackOrder(ordId);
      } else {
        throw new Error(data.message || 'Payment verification is still pending or failed.');
      }
    } catch (err: any) {
      setPaymentError(err.message || 'Verification failed. Make sure you completed the payment.');
    } finally {
      setPaystackCheckingStatus(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentGateway === 'paystack') {
      setIsProcessingPayment(true);
      setPaymentError(null);
      const orderId = `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

      try {
        const response = await fetch('/api/paystack/initialize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: grandTotal,
            email: shipping.email || 'customer@neograil.com',
            orderId,
          }),
        });

        const resData = await response.json();

        if (!response.ok) {
          throw new Error(resData.error || 'Failed to initialize Paystack transaction');
        }

        setPaystackReference(resData.reference);

        if (resData.isSandbox) {
          // Trigger the beautiful interactive simulated sandbox portal within our React view!
          setPaystackSimulatedAmount(resData.amountInGHS);
          setShowPaystackSimulation(true);
        } else {
          // Open real Paystack Checkout window
          window.open(resData.authorizationUrl, '_blank');
          // Update message/state to prompt user
          setPaymentError('A secure checkout window has been opened. Once you complete payment, please verify below.');
        }
      } catch (err: any) {
        console.error('Paystack transaction error:', err);
        setPaymentError(err.message || 'Paystack payment initialization failed.');
      } finally {
        setIsProcessingPayment(false);
      }
      return;
    }

    // Default Stripe payment flow
    if (!payment.cardNumber || !payment.cardName || !payment.expiryDate || !payment.cvv) {
      alert("Please enter your billing information.");
      return;
    }

    setIsProcessingPayment(true);
    setPaymentError(null);

    const orderId = `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const response = await fetch('/api/stripe/pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: grandTotal,
          card: payment,
          orderId,
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Payment processing failed. Please check your card credentials.');
      }

      // Initialize fulfillment status for each item in the order
      const initialFulfillments = cart.map(item => ({
        productId: item.product.id,
        size: item.selectedSize,
        colorName: item.selectedColor.name,
        status: 'Pending' as const
      }));

      // Process order simulation with Stripe Transaction metadata!
      const mockOrder: Order = {
        id: orderId,
        items: [...cart],
        shipping: { ...shipping },
        subtotal,
        shippingCost,
        total: grandTotal,
        date: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        fulfillmentStatuses: initialFulfillments
      };

      if (!useSavedCard && saveNewCard && onSavePaymentMethod) {
        onSavePaymentMethod(payment);
      }

      setPlacedOrder(mockOrder);
      if (onPlaceOrder) {
        onPlaceOrder(mockOrder);
      }
      setStep('success');
      onClearCart();
    } catch (err: any) {
      console.error('Stripe payment flow error:', err);
      setPaymentError(err.message || 'An error occurred during payment verification.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const getStepProgressWidth = () => {
    if (step === 'cart') return '25%';
    if (step === 'shipping') return '50%';
    if (step === 'payment') return '75%';
    return '100%';
  };

  return (
    <div className="bg-white text-black min-h-screen py-10" id="cart-checkout-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Step Progress Flag Bar */}
        <div className="max-w-xl mx-auto mb-12" id="checkout-progress-bar">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
            <span className={step === 'cart' ? 'text-black font-black' : ''}>01 Bag</span>
            <span className={step === 'shipping' ? 'text-black font-black' : ''}>02 Despatch</span>
            <span className={step === 'payment' ? 'text-black font-black' : ''}>03 Payment</span>
            <span className={step === 'success' ? 'text-blue-600 font-black' : ''}>04 Confirmed</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '25%' }}
              animate={{ width: getStepProgressWidth() }}
              transition={{ duration: 0.3 }}
              className="h-full bg-blue-600"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: CART VIEW */}
          {step === 'cart' && (
            <motion.div
              key="cart-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
            >
              {/* Cart Items List */}
              <div className="lg:col-span-8 space-y-6">
                <div className="flex justify-between items-baseline border-b border-gray-100 pb-4">
                  <h1 className="text-xl sm:text-2xl font-sans font-black uppercase tracking-tight text-black">
                    Secure Shopping Bag
                  </h1>
                  <span className="text-xs font-mono text-gray-400">
                    ({cart.length} unique pieces)
                  </span>
                </div>

                {cart.length === 0 ? (
                  <div className="py-20 text-center border border-dashed border-gray-100 rounded-3xl bg-gray-50/50" id="empty-cart-view">
                    <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="font-sans font-bold text-base text-black mb-2 uppercase">Bag is Empty</h3>
                    <p className="text-gray-400 text-xs font-sans mb-6">Your shopping bag is clean. Go hunt some Grails.</p>
                    <button
                      onClick={() => setView('shop')}
                      className="px-6 py-3 bg-black text-white hover:bg-blue-600 font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition duration-300"
                    >
                      BROWSE ALL PRODUCTS
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4" id="cart-items-list">
                    {cart.map((item, index) => (
                      <div
                        key={`${item.product.id}-${item.selectedSize}-${item.selectedColor.name}`}
                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white border border-gray-100 rounded-2xl gap-4"
                      >
                        <div className="flex items-center gap-4">
                          {/* Image thumbnail */}
                          <div className="w-20 h-24 rounded-xl bg-gray-50 overflow-hidden shrink-0">
                            <img
                              src={item.product.images[0]}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          {/* Label meta info */}
                          <div>
                            <h3 className="text-xs sm:text-sm font-sans font-black text-black uppercase line-clamp-1">
                              {item.product.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[10px] font-mono text-gray-400 uppercase font-bold">
                              <span>Size: <span className="text-black font-black">{item.selectedSize}</span></span>
                              <span className="flex items-center gap-1.5">
                                Color: 
                                <span
                                  className="inline-block w-2.5 h-2.5 rounded-full border border-gray-100"
                                  style={{ backgroundColor: item.selectedColor.value }}
                                />
                                <span className="text-black font-black">{item.selectedColor.name}</span>
                              </span>
                            </div>
                            <span className="inline-block text-xs font-mono font-bold text-blue-600 mt-2">
                              GH₵{item.product.price} each
                            </span>
                          </div>
                        </div>

                        {/* Adjust qty & price */}
                        <div className="flex items-center justify-between w-full sm:w-auto gap-6 border-t sm:border-none border-gray-100 pt-3 sm:pt-0">
                          
                          {/* Qty Adjustment */}
                          <div className="inline-flex items-center bg-gray-50 rounded-lg px-2 py-0.5 border border-gray-100">
                            <button
                              onClick={() => handleQtyChange(index, item.quantity - 1)}
                              className="p-1 text-gray-400 hover:text-black font-bold text-xs"
                              aria-label="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-mono font-bold text-black">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleQtyChange(index, item.quantity + 1)}
                              className="p-1 text-gray-400 hover:text-black font-bold text-xs"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Line total */}
                          <div className="text-right">
                            <span className="block text-sm font-sans font-black text-black">
                              GH₵{item.product.price * item.quantity}
                            </span>
                            <button
                              onClick={() => onRemoveItem(index)}
                              className="text-[10px] font-mono text-rose-500 hover:text-rose-600 underline uppercase tracking-wider mt-1 font-bold"
                              aria-label="Remove item"
                            >
                              REMOVE
                            </button>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Summary Checkout Card */}
              <div className="lg:col-span-4">
                <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-6 sticky top-24 shadow-sm" id="cart-summary-card">
                  <h2 className="text-sm font-sans font-black uppercase tracking-wider text-black pb-3 border-b border-gray-100">
                    Order Checkout Info
                  </h2>

                  <div className="space-y-3" id="cart-summary-fees">
                    <div className="flex justify-between text-xs font-sans text-gray-400 font-medium">
                      <span>Bag Subtotal</span>
                      <span className="text-black font-mono">GH₵{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-xs font-sans text-gray-400 font-medium">
                      <span>Express Shipping</span>
                      {shippingCost === 0 ? (
                        <span className="text-blue-600 font-mono font-bold uppercase">FREE OVER GH₵200</span>
                      ) : (
                        <span className="text-black font-mono">GH₵{shippingCost}</span>
                      )}
                    </div>
                    <div className="flex justify-between text-xs font-sans text-gray-400 font-medium">
                      <span>Estimated Taxes</span>
                      <span className="text-blue-600 font-mono uppercase font-bold">INCLUDED</span>
                    </div>
                    <div className="h-px bg-gray-100 my-4" />
                    <div className="flex justify-between items-baseline">
                      <span>Total Charge</span>
                      <span className="text-xl font-sans font-black text-black font-mono">GH₵{grandTotal}</span>
                    </div>
                  </div>

                  {cart.length > 0 && (
                    <button
                      onClick={() => setStep('shipping')}
                      className="w-full py-4 bg-black hover:bg-blue-600 text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2 shadow-lg shadow-black/10"
                      id="cart-proceed-shipping-btn"
                    >
                      PROCEED TO DELIVERY
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {/* Trust guarantees badge */}
                  <div className="space-y-3.5 border-t border-gray-100 pt-6">
                    <div className="flex items-center gap-2.5 text-[10px] font-sans text-gray-400 uppercase tracking-wide font-bold">
                      <Lock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>SECURE 256-BIT SSL BILLING DATA</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[10px] font-sans text-gray-400 uppercase tracking-wide font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>GENUINE VERIFIED AUTHENTICITY</span>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: SHIPPING / DESPATCH DETAILS */}
          {step === 'shipping' && (
            <motion.div
              key="shipping-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
            >
              {/* Form Input Section */}
              <div className="lg:col-span-8">
                <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <h2 className="text-xl font-sans font-black uppercase tracking-tight mb-6 text-black">
                    Despatch & Delivery Details
                  </h2>
                  <form onSubmit={handleShippingSubmit} className="space-y-5">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                          Recipient Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={shipping.fullName}
                          onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                          placeholder="e.g. Noah Westwood"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={shipping.email}
                          onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                          placeholder="e.g. noah@hypebeast.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={shipping.address}
                        onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                        placeholder="e.g. 102 Cyber Boulevard, Apt 4C"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                          City *
                        </label>
                        <input
                          type="text"
                          required
                          value={shipping.city}
                          onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                          placeholder="e.g. New York"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                          Postal / Zip Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={shipping.postalCode}
                          onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-mono"
                          placeholder="e.g. 10001"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                          Country *
                        </label>
                        <select
                          value={shipping.country}
                          onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                        >
                          <option>United States</option>
                          <option>United Kingdom</option>
                          <option>Canada</option>
                          <option>Germany</option>
                          <option>Japan</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                        Contact Phone Number
                      </label>
                      <input
                        type="text"
                        value={shipping.phone}
                        onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                        placeholder="e.g. +1 (555) 123-4567"
                      />
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setStep('cart')}
                        className="px-6 py-3 border border-gray-100 hover:border-gray-300 rounded-xl font-sans text-xs uppercase tracking-widest font-bold text-gray-400 hover:text-black transition"
                      >
                        BACK TO BAG
                      </button>
                      <button
                        type="submit"
                        className="flex-grow py-3.5 bg-black text-white hover:bg-blue-600 font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2"
                        id="shipping-continue-payment-btn"
                      >
                        CONTINUE TO SECURE PAYMENT
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                  </form>
                </div>
              </div>

              {/* Small Order Summary Checklist */}
              <div className="lg:col-span-4">
                <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-4 shadow-sm">
                  <h3 className="text-xs font-sans font-bold uppercase tracking-widest text-black pb-2 border-b border-gray-100">
                    Your Selection
                  </h3>
                  <div className="max-h-48 overflow-y-auto space-y-3 pr-2">
                    {cart.map((item) => (
                      <div key={`${item.product.id}-${item.selectedSize}`} className="flex items-center gap-3">
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-10 h-12 rounded-lg object-cover shrink-0 bg-gray-50"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-grow">
                          <span className="block text-[10px] font-sans font-black text-black truncate uppercase">
                            {item.product.name}
                          </span>
                          <span className="block text-[9px] font-mono text-gray-400 font-bold">
                            SIZE: {item.selectedSize} | QTY: {item.quantity}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold text-black">
                          GH₵{item.product.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 pt-4 space-y-2">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Subtotal</span>
                      <span className="font-mono text-black font-bold">GH₵{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Express Shipping</span>
                      <span className="font-mono text-blue-600 font-bold">{shippingCost === 0 ? "FREE" : `GH₵${shippingCost}`}</span>
                    </div>
                    <div className="flex justify-between text-sm font-sans font-bold text-black pt-2 border-t border-gray-100">
                      <span>Grand Total</span>
                      <span className="font-mono text-black font-black text-sm">GH₵{grandTotal}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: SECURE PAYMENT INTERFACE */}
          {step === 'payment' && (
            <motion.div
              key="payment-step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
            >
              {/* Payment details inputs & virtual animated credit card */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Visual Credit Card Component */}
                <div className="bg-gradient-to-br from-gray-900 via-black to-gray-800 border border-gray-800 p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-xl" id="virtual-credit-card">
                  <div className="absolute top-0 right-0 w-44 h-44 bg-blue-600/10 blur-3xl rounded-full" />
                  <div className="flex justify-between items-start mb-10">
                    <div className="text-xs font-mono tracking-widest text-gray-400 font-bold">NEO.GRAIL PREMIUM VIP</div>
                    <CreditCard className="w-8 h-8 text-white opacity-80" />
                  </div>
                  
                  {/* Card number representation */}
                  <div className="text-lg sm:text-2xl font-mono tracking-widest text-white mb-6">
                    {payment.cardNumber || '••••  ••••  ••••  ••••'}
                  </div>

                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-[9px] font-mono text-gray-500 uppercase tracking-widest font-bold">Cardholder</div>
                      <div className="text-xs sm:text-sm font-sans font-bold text-white uppercase tracking-wider">
                        {payment.cardName || 'YOUR FULL NAME'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-gray-500 uppercase tracking-widest text-right font-bold">Expires</div>
                      <div className="text-xs sm:text-sm font-mono text-white text-right">
                        {payment.expiryDate || 'MM/YY'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Inputs card */}
                <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <h2 className="text-xl font-sans font-black uppercase tracking-tight mb-6 text-black">
                    Secure 256-Bit Payment Gateway
                  </h2>

                  {/* Payment Gateway Toggle */}
                  <div className="mb-8 p-1 bg-gray-50 rounded-2xl border border-gray-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentGateway('stripe')}
                      className={`flex-1 py-3 px-4 rounded-xl font-sans text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition ${
                        paymentGateway === 'stripe'
                          ? 'bg-black text-white shadow-md shadow-black/10'
                          : 'text-gray-400 hover:text-black'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      Global Card (Stripe)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentGateway('paystack')}
                      className={`flex-1 py-3 px-4 rounded-xl font-sans text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition ${
                        paymentGateway === 'paystack'
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                          : 'text-gray-400 hover:text-emerald-500'
                      }`}
                    >
                      <Check className="w-4 h-4 text-emerald-400" />
                      African Checkout (Paystack)
                    </button>
                  </div>

                  {paymentGateway === 'stripe' && savedPaymentMethods.length > 0 && (
                    <div className="mb-6 pb-6 border-b border-gray-100">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-3 font-bold">
                        Payment Method Selection
                      </label>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => setUseSavedCard(true)}
                          className={`flex-1 py-3 px-4 rounded-xl font-sans text-xs uppercase tracking-wider font-bold border transition ${
                            useSavedCard
                              ? 'bg-black text-white border-black shadow-md shadow-black/10'
                              : 'bg-gray-50 text-gray-400 border-gray-100 hover:text-black hover:border-gray-200'
                          }`}
                        >
                          Use Saved Card
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUseSavedCard(false);
                            setPayment({ cardNumber: '', cardName: '', expiryDate: '', cvv: '' });
                          }}
                          className={`flex-1 py-3 px-4 rounded-xl font-sans text-xs uppercase tracking-wider font-bold border transition ${
                            !useSavedCard
                              ? 'bg-black text-white border-black shadow-md shadow-black/10'
                              : 'bg-gray-50 text-gray-400 border-gray-100 hover:text-black hover:border-gray-200'
                          }`}
                        >
                          New Credit Card
                        </button>
                      </div>

                      {useSavedCard && (
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {savedPaymentMethods.map((method) => {
                            const last4 = method.cardNumber.replace(/\s/g, '').slice(-4);
                            const isSelected = selectedCardId === method.id;
                            return (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => setSelectedCardId(method.id)}
                                className={`p-4 rounded-xl border text-left flex items-center gap-3 transition ${
                                  isSelected
                                    ? 'bg-blue-50/50 border-blue-600 shadow-sm'
                                    : 'bg-gray-50/50 border-gray-100 hover:border-gray-200'
                                }`}
                              >
                                <CreditCard className={`w-5 h-5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                                <div className="min-w-0">
                                  <span className={`block text-xs font-sans font-bold uppercase tracking-wider ${isSelected ? 'text-blue-600' : 'text-black'}`}>
                                    •••• {last4}
                                  </span>
                                  <span className="block text-[9px] font-mono text-gray-400 mt-0.5 uppercase truncate">
                                    {method.cardName} &bull; {method.expiryDate}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  <form onSubmit={handlePaymentSubmit} className="space-y-5">
                    
                    {paymentGateway === 'paystack' ? (
                      <div className="space-y-6">
                        <div className="p-6 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-500 rounded-xl text-white">
                              <Check className="w-5 h-5 stroke-[3]" />
                            </div>
                            <div>
                              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-emerald-950">
                                Paystack Africa Checkout
                              </h3>
                              <p className="text-[10px] font-mono text-emerald-700/80 uppercase">
                                Cards, Banks, USSD & Mobile Money
                              </p>
                            </div>
                          </div>
                          
                          <p className="text-xs text-emerald-900/80 font-sans leading-relaxed">
                            Paystack is a leading payment processor across Africa. You can pay securely in local currencies (GHS, etc.) with real-time, zero-delay clearance.
                          </p>

                          <div className="pt-2 border-t border-emerald-100/60 flex justify-between text-xs font-sans">
                            <span className="text-emerald-800">Processing Mode:</span>
                            <span className="font-mono text-emerald-950 font-bold">GHS Native Settlement</span>
                          </div>
                          <div className="flex justify-between text-xs font-sans font-bold text-emerald-950 pt-1">
                            <span>Amount in GHS:</span>
                            <span className="font-mono">GH₵{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                            Billing Email Address *
                          </label>
                          <input
                            type="email"
                            required
                            value={shipping.email}
                            onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-emerald-600 font-sans"
                            placeholder="customer@neograil.com"
                          />
                          <p className="text-[10px] text-gray-400 font-sans mt-1">
                            Paystack requires a valid email to process and send your checkout receipt.
                          </p>
                        </div>

                        {paystackReference && (
                          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl space-y-3">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                              <p className="text-[11px] font-sans font-bold text-blue-900 uppercase tracking-wider">
                                Payment Session Initialized
                              </p>
                            </div>
                            <p className="text-[11px] text-blue-700/90 font-sans leading-relaxed">
                              Reference: <code className="font-mono font-bold bg-blue-100/50 px-1.5 py-0.5 rounded text-blue-950">{paystackReference}</code>
                            </p>
                            
                            {!showPaystackSimulation && (
                              <button
                                type="button"
                                onClick={() => handleVerifyPaystack(paystackReference, `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`)}
                                disabled={paystackCheckingStatus}
                                className="w-full py-2.5 bg-blue-600 text-white hover:bg-blue-700 font-sans text-[10px] uppercase font-bold tracking-widest rounded-lg flex items-center justify-center gap-2 transition"
                              >
                                {paystackCheckingStatus ? 'VERIFYING...' : 'VERIFY TRANSACTION STATUS'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      useSavedCard ? (
                        <div className="p-5 border border-dashed border-gray-100 rounded-2xl bg-gray-50/50 flex flex-col items-center text-center justify-center">
                          <ShieldCheck className="w-8 h-8 text-blue-600 mb-2" />
                          <h4 className="text-xs font-sans font-bold uppercase text-black mb-1">
                            Saved Card Auto-Filled
                          </h4>
                          <p className="text-[11px] text-gray-400 font-sans max-w-xs">
                            Your saved card is securely selected. Check details on the virtual card above. Click place order to finalize.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                              Credit Card Number *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={19}
                              value={payment.cardNumber}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                                setPayment({ ...payment, cardNumber: val });
                              }}
                              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-mono"
                              placeholder="4111  2222  3333  4444"
                            />
                          </div>


                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                            Cardholder Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={payment.cardName}
                            onChange={(e) => setPayment({ ...payment, cardName: e.target.value })}
                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                            placeholder="Noah Westwood"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                              Expiry Date (MM/YY) *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={5}
                              value={payment.expiryDate}
                              onChange={(e) => {
                                let val = e.target.value;
                                if (val.length === 2 && !val.includes('/')) {
                                  val += '/';
                                }
                                setPayment({ ...payment, expiryDate: val });
                              }}
                              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-mono"
                              placeholder="12/28"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-2 font-bold">
                              CVV Code *
                            </label>
                            <input
                              type="password"
                              required
                              maxLength={4}
                              value={payment.cvv}
                              onChange={(e) => setPayment({ ...payment, cvv: e.target.value })}
                              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-mono"
                              placeholder="•••"
                            />
                          </div>
                        </div>

                        {onSavePaymentMethod && (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="checkbox"
                              id="save-new-card-checkbox"
                              checked={saveNewCard}
                              onChange={(e) => setSaveNewCard(e.target.checked)}
                              className="w-4 h-4 text-blue-600 border-gray-200 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="save-new-card-checkbox" className="text-xs text-gray-500 font-sans select-none cursor-pointer">
                              Save card in Payment Vault for future copping
                            </label>
                          </div>
                        )}
                      </>
                    ))}

                    {paymentError && (
                      <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-xs font-sans flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                        <p className="font-medium">{paymentError}</p>
                      </div>
                    )}

                    <div className="flex gap-4 pt-4 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setStep('shipping')}
                        disabled={isProcessingPayment}
                        className="px-6 py-3 border border-gray-100 hover:border-gray-300 rounded-xl font-sans text-xs uppercase tracking-widest font-bold text-gray-400 hover:text-black transition disabled:opacity-50"
                      >
                        BACK TO SHIPPING
                      </button>
                       <button
                        type="submit"
                        disabled={isProcessingPayment}
                        className={`flex-grow py-3.5 text-white disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed transition duration-300 font-sans text-xs uppercase font-bold tracking-widest rounded-xl flex items-center justify-center gap-2 ${
                          paymentGateway === 'paystack'
                            ? 'bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/10'
                            : 'bg-black hover:bg-blue-600 shadow-lg shadow-black/10'
                        }`}
                        id="payment-place-order-btn"
                      >
                        {isProcessingPayment ? (
                          <>
                            PROCESSING...
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          </>
                        ) : (
                          paymentGateway === 'paystack' ? (
                            <>
                              INITIALIZE CHECKOUT (GH₵{grandTotal.toLocaleString()})
                              <ArrowRight className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              PLACE ORDER OF GH₵{grandTotal}
                              <ShieldCheck className="w-4 h-4" />
                            </>
                          )
                        )}
                      </button>
                    </div>

                  </form>
                </div>
              </div>

              {/* Recap address box */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-4 shadow-sm">
                  <h3 className="text-xs font-sans font-bold uppercase tracking-widest text-black pb-2 border-b border-gray-100">
                    Despatch Destination
                  </h3>
                  <div className="text-xs font-sans space-y-1.5 text-gray-500">
                    <p className="font-bold text-black">{shipping.fullName}</p>
                    <p>{shipping.email}</p>
                    <p>{shipping.address}</p>
                    <p>{shipping.city}, {shipping.postalCode}</p>
                    <p>{shipping.country}</p>
                    <p>{shipping.phone}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: ORDER CONVENIENCE SUCCESS BILLING CARD */}
          {step === 'success' && placedOrder && (
            <motion.div
              key="success-step"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto bg-white border border-gray-100 rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-lg text-black"
              id="checkout-success-view"
            >
              
              {/* Confirmed check circle */}
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <div className="text-center mb-8">
                <h1 className="text-2xl sm:text-3xl font-sans font-black uppercase tracking-tight text-black mb-2">
                  ORDER SECURED
                </h1>
                <p className="text-gray-400 text-xs font-mono uppercase tracking-widest font-bold">
                  Thank you for copping. Vault receipt generated.
                </p>
              </div>

              {/* Receipt details */}
              <div className="border border-gray-100 bg-gray-50/50 rounded-2xl p-6 space-y-5 mb-8" id="success-receipt">
                
                <div className="flex justify-between items-center text-xs font-mono border-b border-gray-100 pb-3">
                  <span className="text-gray-400 uppercase font-bold">Receipt Code</span>
                  <span className="text-blue-600 font-bold">{placedOrder.id}</span>
                </div>

                <div className="flex justify-between items-center text-xs font-mono border-b border-gray-100 pb-3">
                  <span className="text-gray-400 uppercase font-bold">Timestamp</span>
                  <span className="text-black font-bold">{placedOrder.date}</span>
                </div>

                <div className="space-y-3.5">
                  <span className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Items Secured:</span>
                  {placedOrder.items.map((item) => (
                    <div key={`${item.product.id}-${item.selectedSize}`} className="flex justify-between items-center text-xs">
                      <div className="min-w-0 flex-grow">
                        <span className="block text-black uppercase font-sans font-bold truncate">
                          {item.product.name}
                        </span>
                        <span className="block text-[10px] font-mono text-gray-400 uppercase font-bold">
                          SIZE: {item.selectedSize} | QTY: {item.quantity}
                        </span>
                      </div>
                      <span className="text-black font-mono font-bold shrink-0 ml-4">
                        GH₵{item.product.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Bag Subtotal</span>
                    <span className="font-mono text-black font-bold">GH₵{placedOrder.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Express Despatch</span>
                    <span className="font-mono text-blue-600 font-bold">{placedOrder.shippingCost === 0 ? "FREE" : `GH₵${placedOrder.shippingCost}`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-sans font-black text-black pt-2 border-t border-gray-100">
                    <span>Total Charged</span>
                    <span className="font-mono text-blue-600 text-base font-black">GH₵{placedOrder.total}</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 text-center">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">
                    Dispatched To: <span className="text-black font-black">{placedOrder.shipping.fullName}</span>, {placedOrder.shipping.city}, {placedOrder.shipping.postalCode}
                  </span>
                </div>

              </div>

              {/* Back to actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => onTrackOrder && onTrackOrder(placedOrder.id)}
                  className="flex-grow py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2"
                  id="checkout-track-live-btn"
                >
                  <Truck className="w-4 h-4" />
                  Track Live Shipment
                </button>
                <button
                  onClick={() => setView('shop')}
                  className="flex-grow py-3.5 bg-black text-white hover:bg-blue-600 font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2"
                >
                  KEEP COPPING GRAILS
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-6 py-3.5 border border-gray-100 hover:border-gray-300 rounded-xl font-sans text-xs uppercase tracking-widest font-bold text-gray-400 hover:text-black transition"
                >
                  PRINT RECEIPT
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Paystack Sandbox Interactive Simulation Modal */}
        <AnimatePresence>
          {showPaystackSimulation && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-[#011b33] border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden text-white shadow-2xl font-sans"
              >
                {/* Paystack Simulator Header */}
                <div className="bg-[#0b2b4d] px-6 py-5 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 bg-[#3bb75e] rounded-full animate-ping" />
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#3bb75e] font-bold bg-[#3bb75e]/10 px-2 py-0.5 rounded">
                      Paystack Simulator
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPaystackSimulation(false)}
                    className="text-slate-400 hover:text-white text-sm"
                  >
                    Cancel
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  {/* Order / billing summary */}
                  <div className="space-y-1.5 text-center">
                    <p className="text-[10px] uppercase font-mono tracking-widest text-slate-400">Paying Merchant</p>
                    <h3 className="text-sm font-black tracking-widest uppercase text-white">NEO.GRAIL STREETWEAR</h3>
                    <p className="text-2xl font-mono font-black text-[#3bb75e] mt-2">
                      GH₵{paystackSimulatedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 font-mono">
                      {shipping.email || 'customer@neograil.com'}
                    </p>
                  </div>

                  {/* Payment method selection list */}
                  <div className="space-y-3">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                      Select Simulated Payment Method
                    </span>

                    {/* Sim Card Option */}
                    <button
                      type="button"
                      onClick={() => handleVerifyPaystack(paystackReference || 'pstk_sim_default', `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`)}
                      disabled={paystackCheckingStatus}
                      className="w-full bg-[#0a233c] hover:bg-[#0f2e4e] border border-slate-800 rounded-xl p-4 text-left flex items-center justify-between transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#3bb75e]/10 border border-[#3bb75e]/20 flex items-center justify-center text-[#3bb75e]">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wide text-white group-hover:text-[#3bb75e] transition">
                            Simulate Card Payment
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            Visa, MasterCard, Verve
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition" />
                    </button>

                    {/* Sim Bank Option */}
                    <button
                      type="button"
                      onClick={() => handleVerifyPaystack(paystackReference || 'pstk_sim_default', `NEO-ORD-${Math.floor(100000 + Math.random() * 900000)}`)}
                      disabled={paystackCheckingStatus}
                      className="w-full bg-[#0a233c] hover:bg-[#0f2e4e] border border-slate-800 rounded-xl p-4 text-left flex items-center justify-between transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#3bb75e]/10 border border-[#3bb75e]/20 flex items-center justify-center text-[#3bb75e]">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wide text-white group-hover:text-[#3bb75e] transition">
                            Simulate Bank Transfer
                          </span>
                          <span className="block text-[10px] text-slate-400">
                            GTBank, Kuda, Access Bank, Zenith
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition" />
                    </button>
                  </div>

                  {/* Info notice */}
                  <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl flex gap-3 text-slate-400">
                    <ShieldCheck className="w-5 h-5 text-[#3bb75e] shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed">
                      This simulates Paystack's transaction flow perfectly. To use real money, specify your <code className="font-mono text-emerald-300">PAYSTACK_SECRET_KEY</code> in environment variables.
                    </p>
                  </div>
                </div>

                <div className="bg-[#021426] px-6 py-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>SECURED BY PAYSTACK SIMULATOR</span>
                  <span>v1.0.0</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Paystack Payment Success Modal */}
        <AnimatePresence>
          {showPaystackSuccessModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/85 z-50 flex items-center justify-center p-4 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-zinc-950 border border-emerald-500/20 rounded-3xl w-full max-w-md overflow-hidden text-white shadow-[0_0_50px_rgba(16,185,129,0.15)] font-sans"
              >
                {/* Header Banner */}
                <div className="bg-[#022c22] px-6 py-6 border-b border-emerald-500/20 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 to-transparent opacity-50" />
                  
                  {/* Glowing Check icon */}
                  <div className="w-16 h-16 bg-emerald-500 text-zinc-950 rounded-full flex items-center justify-center mx-auto mb-4 relative z-10 shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-pulse">
                    <Check className="w-8 h-8 stroke-[3]" />
                  </div>
                  
                  <h3 className="text-lg font-sans font-black tracking-widest uppercase text-emerald-400 relative z-10">
                    TRANSACTION SUCCESSFUL
                  </h3>
                  <p className="text-[10px] font-mono text-emerald-300 uppercase tracking-widest font-bold mt-1 relative z-10">
                    Cleared Via Paystack Merchant API
                  </p>
                </div>

                <div className="p-6 space-y-6">
                  {/* Order detail box */}
                  <div className="bg-[#022c22]/20 border border-emerald-500/10 rounded-2xl p-5 space-y-4 text-center">
                    <div className="space-y-1">
                      <span className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold">
                        CONFIRMED ORDER CODE
                      </span>
                      <span className="block text-base font-mono font-black text-white tracking-widest select-all bg-black/40 py-1.5 px-3 rounded-lg border border-zinc-900 inline-block">
                        {paystackSuccessOrderId}
                      </span>
                    </div>

                    <div className="h-px bg-emerald-500/10 w-full" />

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400 uppercase font-mono tracking-wider">Settlement Ccy</span>
                      <span className="font-mono text-emerald-400 font-bold">GHS (Ghanaian Cedi)</span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400 uppercase font-mono tracking-wider">Total Debited</span>
                      <span className="font-mono text-emerald-400 font-black text-sm">
                        GH₵{grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 text-center leading-relaxed font-sans">
                    Your cedi-denominated drop is secured! A digital shipment label has been generated for delivery tracking.
                  </p>

                  {/* Actions */}
                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPaystackSuccessModal(false);
                        if (onTrackOrder) {
                          onTrackOrder(paystackSuccessOrderId);
                        }
                      }}
                      className="w-full py-4 bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-sans text-xs uppercase font-bold tracking-widest rounded-xl flex items-center justify-center gap-2.5 transition duration-300 shadow-lg shadow-emerald-500/10 font-bold"
                    >
                      <Truck className="w-4 h-4 text-zinc-950" />
                      TRACK SHIPMENT NOW
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPaystackSuccessModal(false)}
                      className="w-full py-3.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-sans text-xs uppercase font-bold tracking-widest rounded-xl flex items-center justify-center gap-2 transition duration-300 border border-zinc-800 font-bold"
                    >
                      VIEW DETAILED RECEIPT
                    </button>
                  </div>
                </div>

                <div className="bg-[#021812] px-6 py-4 border-t border-emerald-500/10 flex items-center justify-between text-[10px] text-emerald-500/60 font-mono">
                  <span>SECURE GHS CLEARANCE</span>
                  <span>VERIFIED</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
