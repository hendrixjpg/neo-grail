import React, { useState } from 'react';
import { 
  Building, Plus, Edit2, Trash2, TrendingUp, DollarSign, Coins,
  ShoppingBag, Check, Truck, FileText, Globe, User, X, 
  ChevronRight, Image, ArrowLeftRight, ChevronDown, Settings, 
  Clock, AlertCircle, Inbox, Tag, Mail, Users, Sparkles,
  CreditCard, ArrowUpRight, Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend 
} from 'recharts';
import { Product, Vendor, Order, ColorOption, OrderItemFulfillment } from '../types';

interface VendorPortalProps {
  vendors: Vendor[];
  currentVendor: Vendor | null;
  onLoginAsVendor: (vendorId: string | null) => void;
  onRegisterVendor: (vendor: Omit<Vendor, 'joinedDate' | 'rating' | 'balance'>) => void;
  onUpdateVendorProfile: (vendor: Vendor) => void;
  products: Product[];
  onAddProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  orders: Order[];
  onUpdateFulfillment: (orderId: string, productId: string, size: string, colorName: string, status: OrderItemFulfillment['status']) => void;
  setView: (view: 'home' | 'shop' | 'cart-checkout') => void;
  onDeleteVendor?: (vendorId: string) => void;
  onPurgeAllVendors?: () => void;
  user: any | null;
}

export default function VendorPortal({
  vendors,
  currentVendor,
  onLoginAsVendor,
  onRegisterVendor,
  onUpdateVendorProfile,
  products,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  orders,
  onUpdateFulfillment,
  setView,
  onDeleteVendor,
  onPurgeAllVendors,
  user,
}: VendorPortalProps) {
  // Tabs: 'dashboard' | 'inventory' | 'orders' | 'profile'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'orders' | 'profile'>('dashboard');
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states for adding/editing product
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState(100);
  const [prodOrigPrice, setProdOrigPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('Outerwear');
  const [prodDesc, setProdDesc] = useState('');
  const [prodSizes, setProdSizes] = useState<string[]>(['M', 'L', 'XL']);
  const [prodColors, setProdColors] = useState<ColorOption[]>([
    { name: 'Core Black', value: '#000000' },
  ]);
  const [prodDetails, setProdDetails] = useState('');
  const [prodTags, setProdTags] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Form states for Vendor Registration
  const [regName, setRegName] = useState('');
  const [regTagline, setRegTagline] = useState('');
  const [regBio, setRegBio] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regLogo, setRegLogo] = useState('');
  const [regBanner, setRegBanner] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Authentication states for entering an existing vendor's dashboard
  const [authVendorId, setAuthVendorId] = useState<string | null>(null);
  const [authPasswordInput, setAuthPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Payout states
  const [isPayoutRequesting, setIsPayoutRequesting] = useState(false);
  const [payoutSuccessMsg, setPayoutSuccessMsg] = useState('');

  // Form states for Vendor Profile editing
  const [editTagline, setEditTagline] = useState(currentVendor?.tagline || '');
  const [editBio, setEditBio] = useState(currentVendor?.bio || '');
  const [editEmail, setEditEmail] = useState(currentVendor?.email || '');
  const [editLogo, setEditLogo] = useState(currentVendor?.logo || '');
  const [editBanner, setEditBanner] = useState(currentVendor?.banner || '');

  // Custom confirmation modal state
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const triggerConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmConfig({ title, message, onConfirm });
  };

  // Retrieve current vendor's items & sales
  const vendorProducts = currentVendor 
    ? products.filter(p => p.vendorId === currentVendor.id)
    : [];

  // Filter orders containing items from this vendor
  const vendorOrders = currentVendor 
    ? orders.filter(order => order.items.some(item => item.product.vendorId === currentVendor.id))
    : [];

  // Calculate earnings and volumes
  const totalVendorSales = vendorOrders.reduce((sum, order) => {
    const vendorItems = order.items.filter(item => item.product.vendorId === currentVendor?.id);
    const orderVendorSum = vendorItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    return sum + orderVendorSum;
  }, 0);

  // --- Recharts Custom Tooltips ---
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black text-white p-3 border border-zinc-800 rounded-xl shadow-lg font-mono text-[11px]" id="tooltip-sales-trend">
          <p className="font-bold border-b border-zinc-800 pb-1 mb-1">{label}</p>
          <p className="text-blue-400">Revenue: <span className="text-white font-bold">GH₵{payload[0].value}</span></p>
          {payload[0].payload["Order Count"] !== undefined && (
            <p className="text-gray-400 mt-0.5">Orders: <span className="text-white font-bold">{payload[0].payload["Order Count"]}</span></p>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black text-white p-3 border border-zinc-800 rounded-xl shadow-lg font-mono text-[11px] max-w-xs" id="tooltip-inventory">
          <p className="font-bold border-b border-zinc-800 pb-1 mb-1 truncate">{payload[0].payload.fullName || label}</p>
          <p className="text-teal-400">Available Stock: <span className="text-white font-bold">{payload[0].value} units</span></p>
          <p className="text-gray-400 mt-0.5">Unit Price: <span className="text-white font-bold">GH₵{payload[0].payload["Price (GH₵)"]}</span></p>
        </div>
      );
    }
    return null;
  };

  // --- Generate 7-day Daily Sales Trend Data ---
  const generateLast7Days = () => {
    const result = [];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      const monthName = months[d.getMonth()];
      const dayNum = d.getDate();
      const label = `${monthName} ${dayNum}`; // e.g. "Jun 24"
      
      const matchStringFull = `${fullMonths[d.getMonth()]} ${dayNum}, ${d.getFullYear()}`;
      const matchStringShort = `${fullMonths[d.getMonth()]} ${dayNum}`;
      
      result.push({
        label,
        matchStringFull,
        matchStringShort,
      });
    }
    return result;
  };

  // Baseline brand sales to populate trend waves beautifully
  const brandBaseSales: Record<string, number[]> = {
    'neo-grail': [320, 450, 180, 540, 220, 680, 0],
    'void-labs': [210, 150, 390, 220, 480, 110, 0],
    'apex-archive': [180, 280, 120, 310, 150, 440, 0],
    'sensei-couture': [90, 120, 80, 160, 110, 240, 0],
  };

  const daysWindow = generateLast7Days();
  const salesChartData = currentVendor ? daysWindow.map((day, idx) => {
    // Filter orders matching this day
    const matchingOrders = vendorOrders.filter(order => {
      const orderDateClean = order.date.toLowerCase();
      return orderDateClean.includes(day.matchStringFull.toLowerCase()) || 
             orderDateClean.includes(day.matchStringShort.toLowerCase()) ||
             orderDateClean.includes(day.label.toLowerCase());
    });

    // Sum sales for active vendor's items in these matching orders
    const liveSales = matchingOrders.reduce((sum, order) => {
      const vendorItems = order.items.filter(item => item.product.vendorId === currentVendor.id);
      return sum + vendorItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    }, 0);

    const baseList = brandBaseSales[currentVendor.id] || [120, 200, 150, 280, 190, 310, 0];
    const baseVal = baseList[idx] || 0;

    return {
      name: day.label,
      "Sales Revenue": baseVal + liveSales,
      "Order Count": matchingOrders.length + (baseVal > 0 ? 1 : 0),
    };
  }) : [];

  // --- Generate Inventory levels data per release SKU ---
  const inventoryChartData = vendorProducts.map(p => {
    let shortName = p.name;
    if (p.name.length > 14) {
      shortName = p.name.substring(0, 13) + '..';
    }
    const stockCount = p.inStock ? ((p.name.length * 3) % 28 + 12) : 0;
    return {
      name: shortName,
      fullName: p.name,
      "Stock Count": stockCount,
      "Price (GH₵)": p.price,
    };
  });

  // --- Generate 6-month Monthly Sales & Pending Payouts Data ---
  const generateLast6Months = () => {
    const result = [];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const fullMonthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      result.push({
        short: monthNames[d.getMonth()],
        full: fullMonthNames[d.getMonth()],
        year: d.getFullYear()
      });
    }
    return result;
  };

  const brandBaseMonthlySales: Record<string, { settled: number; pending: number }[]> = {
    'neo-grail': [
      { settled: 2500, pending: 0 },
      { settled: 3100, pending: 0 },
      { settled: 1800, pending: 0 },
      { settled: 4200, pending: 0 },
      { settled: 5400, pending: 800 },
      { settled: 800, pending: 1200 },
    ],
    'void-labs': [
      { settled: 1200, pending: 0 },
      { settled: 1900, pending: 0 },
      { settled: 2400, pending: 0 },
      { settled: 1500, pending: 0 },
      { settled: 3200, pending: 450 },
      { settled: 600, pending: 950 },
    ],
    'apex-archive': [
      { settled: 800, pending: 0 },
      { settled: 1400, pending: 0 },
      { settled: 1100, pending: 0 },
      { settled: 2200, pending: 0 },
      { settled: 1900, pending: 300 },
      { settled: 400, pending: 600 },
    ],
    'sensei-couture': [
      { settled: 500, pending: 0 },
      { settled: 800, pending: 0 },
      { settled: 950, pending: 0 },
      { settled: 1200, pending: 0 },
      { settled: 1500, pending: 200 },
      { settled: 300, pending: 400 },
    ],
  };

  const isMatchingMonth = (orderDate: string, monthFull: string, year: number) => {
    const normalized = orderDate.toLowerCase();
    return normalized.includes(monthFull.toLowerCase()) && normalized.includes(year.toString());
  };

  const last6Months = generateLast6Months();
  const monthlyChartData = currentVendor ? last6Months.map((m, idx) => {
    const matchingOrders = vendorOrders.filter(o => isMatchingMonth(o.date, m.full, m.year));
    
    let liveSettled = 0;
    let livePending = 0;
    
    matchingOrders.forEach(order => {
      const vendorItems = order.items.filter(item => item.product.vendorId === currentVendor.id);
      vendorItems.forEach(item => {
        const currentStatus = order.fulfillmentStatuses?.find(
          fs => fs.productId === item.product.id && fs.size === item.selectedSize
        )?.status || 'Pending';
        
        const itemTotal = item.product.price * item.quantity;
        if (currentStatus === 'Delivered') {
          liveSettled += itemTotal;
        } else {
          livePending += itemTotal;
        }
      });
    });
    
    const baseData = brandBaseMonthlySales[currentVendor.id] || [
      { settled: 400, pending: 0 },
      { settled: 600, pending: 0 },
      { settled: 500, pending: 0 },
      { settled: 800, pending: 0 },
      { settled: 1200, pending: 200 },
      { settled: 300, pending: 400 },
    ];
    const baseVal = baseData[idx] || { settled: 0, pending: 0 };
    
    return {
      name: `${m.short} ${m.year % 100}`,
      fullMonth: `${m.full} ${m.year}`,
      "Settled Earnings": baseVal.settled + liveSettled,
      "Pending Payouts": baseVal.pending + livePending,
      "Total Sales": baseVal.settled + liveSettled + baseVal.pending + livePending,
    };
  }) : [];

  const totalPendingPayouts = monthlyChartData.reduce((sum, d) => sum + d["Pending Payouts"], 0);
  const totalSettledEarnings = monthlyChartData.reduce((sum, d) => sum + d["Settled Earnings"], 0);

  const CustomMonthlyTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black text-white p-3 border border-zinc-800 rounded-xl shadow-lg font-mono text-[11px]" id="tooltip-monthly-summary">
          <p className="font-bold border-b border-zinc-800 pb-1 mb-1">{label}</p>
          <p className="text-emerald-400">Settled Earnings: <span className="text-white font-bold">GH₵{payload[0].value}</span></p>
          <p className="text-amber-500">Pending Payouts: <span className="text-white font-bold">GH₵{payload[1].value}</span></p>
          <p className="text-blue-400 border-t border-zinc-800 pt-1 mt-1 font-black">
            Total Sales: <span className="text-white">GH₵{(payload[0].value || 0) + (payload[1].value || 0)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  // Unsplash defaults
  const getDefaultCategoryImages = (cat: string): string[] => {
    switch (cat) {
      case 'Outerwear':
        return [
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80'
        ];
      case 'Tops':
        return [
          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80'
        ];
      case 'Pants':
        return [
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1517423568366-8b83523034fd?auto=format&fit=crop&w=800&q=80'
        ];
      case 'Footwear':
        return [
          'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=800&q=80'
        ];
      case 'Accessories':
      default:
        return [
          'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80'
        ];
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdPrice(120);
    setProdOrigPrice('');
    setProdCategory('Outerwear');
    setProdDesc('');
    setProdSizes(['S', 'M', 'L', 'XL']);
    setProdColors([
      { name: 'Pitch Black', value: '#0f172a' },
      { name: 'Vapour grey', value: '#cbd5e1' }
    ]);
    setProdDetails('500 GSM loopback organic cotton\nPreshrunk and garment dyed\nHeavy oversized fitting');
    setProdTags('STREETWEAR, VINTAGE, NEW');
    setProdImages([]);
    setImageUrlInput('');
    setShowAddModal(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdPrice(p.price);
    setProdOrigPrice(p.originalPrice ? p.originalPrice.toString() : '');
    setProdCategory(p.category);
    setProdDesc(p.description);
    setProdSizes(p.sizes);
    setProdColors(p.colors);
    setProdDetails(p.details.join('\n'));
    setProdTags(p.tags.join(', '));
    setProdImages(p.images);
    setImageUrlInput('');
    setShowAddModal(true);
  };

  const handleAddImage = () => {
    if (imageUrlInput.trim()) {
      setProdImages([...prodImages, imageUrlInput.trim()]);
      setImageUrlInput('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setProdImages(prodImages.filter((_, i) => i !== index));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodDesc.trim()) {
      alert("Please enter product name and description");
      return;
    }

    const finalImages = prodImages.length > 0 
      ? prodImages 
      : getDefaultCategoryImages(prodCategory);

    const detailsArray = prodDetails
      ? prodDetails.split('\n').filter(line => line.trim())
      : ["Premium luxury fitting", "Ethically sourced fabrics"];

    const tagsArray = prodTags
      ? prodTags.split(',').map(tag => tag.trim().toUpperCase()).filter(Boolean)
      : ["STREETWEAR", "GRAIL"];

    if (editingProduct) {
      // Edit mode
      const updatedProduct: Product = {
        ...editingProduct,
        name: prodName,
        price: prodPrice,
        originalPrice: prodOrigPrice ? Number(prodOrigPrice) : undefined,
        category: prodCategory,
        description: prodDesc,
        sizes: prodSizes,
        colors: prodColors,
        details: detailsArray,
        tags: tagsArray,
        images: finalImages,
      };
      onEditProduct(updatedProduct);
    } else {
      // Create mode
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        name: prodName,
        price: prodPrice,
        originalPrice: prodOrigPrice ? Number(prodOrigPrice) : undefined,
        category: prodCategory,
        description: prodDesc,
        sizes: prodSizes,
        colors: prodColors,
        details: detailsArray,
        tags: tagsArray,
        images: finalImages,
        rating: 5.0,
        reviewCount: 1,
        inStock: true,
        isNew: true,
        vendorId: currentVendor?.id || 'neo-grail',
        vendorName: currentVendor?.name || 'NEO.GRAIL',
        reviews: [
          {
            id: `rev-1`,
            author: "System Audit",
            rating: 5,
            date: new Date().toISOString().split('T')[0],
            comment: "Genuine verified drop authenticated by the platform."
          }
        ]
      };
      onAddProduct(newProduct);
    }

    setShowAddModal(false);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      alert("Please fill in Brand Name and Contact Email.");
      return;
    }

    const brandId = regName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const newVendor: Omit<Vendor, 'joinedDate' | 'rating' | 'balance'> = {
      id: brandId,
      name: regName,
      tagline: regTagline || "Independent Streetwear Collective",
      bio: regBio || "Exclusive archive collection drops.",
      email: regEmail,
      logo: regLogo || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80",
      banner: regBanner || "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&h=400&q=80",
      password: regPassword || brandId,
    };

    onRegisterVendor(newVendor);
    setShowRegisterModal(false);
    onLoginAsVendor(brandId);
    setEditTagline(newVendor.tagline);
    setEditBio(newVendor.bio);
    setEditEmail(newVendor.email);
    setEditLogo(newVendor.logo);
    setEditBanner(newVendor.banner);
    setActiveTab('dashboard');
    setRegPassword('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVendor) return;

    const updatedVendor: Vendor = {
      ...currentVendor,
      tagline: editTagline,
      bio: editBio,
      email: editEmail,
      logo: editLogo,
      banner: editBanner
    };

    onUpdateVendorProfile(updatedVendor);
    alert("Profile saved successfully.");
  };

  const toggleSizeSelection = (size: string) => {
    if (prodSizes.includes(size)) {
      setProdSizes(prodSizes.filter(s => s !== size));
    } else {
      setProdSizes([...prodSizes, size]);
    }
  };

  const addColorOption = (colorName: string, colorHex: string) => {
    if (!colorName.trim() || !colorHex.trim()) return;
    setProdColors([...prodColors, { name: colorName.trim(), value: colorHex.trim() }]);
  };

  const handleVerifyAndLogin = (vendor: Vendor) => {
    const correctPassword = vendor.password || vendor.id;
    if (authPasswordInput === correctPassword) {
      onLoginAsVendor(vendor.id);
      setEditTagline(vendor.tagline);
      setEditBio(vendor.bio);
      setEditEmail(vendor.email);
      setEditLogo(vendor.logo);
      setEditBanner(vendor.banner);
      setActiveTab('dashboard');
      setAuthVendorId(null);
      setAuthPasswordInput('');
      setAuthError('');
    } else {
      setAuthError('INVALID ACCESS KEY. ACCESS REJECTED.');
    }
  };

  // Require customer/VIP account login first to protect data cross-user
  if (!user) {
    return (
      <div className="bg-white text-black min-h-screen py-24 px-4 flex flex-col items-center justify-center font-sans" id="vendor-auth-required-view">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-zinc-100 text-zinc-950 rounded-full flex items-center justify-center mx-auto border border-zinc-200">
            <Shield className="w-8 h-8 text-rose-500 animate-pulse" />
          </div>
          <h2 className="text-2xl font-sans font-black uppercase text-black tracking-tight">VIP ACCESS ONLY</h2>
          <p className="text-zinc-500 text-xs leading-relaxed font-sans">
            The Designer Hub is private. Please sign in or create a User VIP Account in the top-right profile drawer to access or establish your own streetwear labels.
          </p>
          <button
            onClick={() => {
              setView('home');
              alert("Click the profile icon in the top right corner of the page to sign in or sign up!");
            }}
            className="w-full py-3.5 bg-black hover:bg-zinc-800 text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition duration-200"
          >
            GO TO HOME & SIGN IN
          </button>
        </div>
      </div>
    );
  }

  // Filter vendors to only display those registered by the current logged-in VIP account
  const userVendors = vendors.filter(v => v.ownerEmail === user.email);

  // If NOT logged in as a vendor, show the beautiful Login & Register Hub
  if (!currentVendor) {
    return (
      <div className="bg-white text-black min-h-screen py-12" id="vendor-gate-view">
        <div className="max-w-4xl mx-auto px-4">
          
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-blue-600 font-mono text-[10px] font-bold uppercase mb-4">
              <Building className="w-3.5 h-3.5" />
              SHARED VENDOR PROTOCOL
            </span>
            <h1 className="text-3xl sm:text-5xl font-sans font-black uppercase tracking-tight text-black mb-3">
              THE DESIGNER PORTAL
            </h1>
            <p className="text-gray-500 text-xs font-sans max-w-lg mx-auto leading-relaxed">
              NEO.GRAIL is now a shared decentralized infrastructure. Register your streetwear label, deploy custom drops, track virtual shipments, and claim full revenue margins.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            
            {/* Box 1: Select Existing Vendor */}
            <div className="p-8 border border-gray-100 bg-gray-50/50 rounded-3xl flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-4 mb-2">
                  <h3 className="font-sans font-black text-lg text-black uppercase flex items-center gap-2">
                    <ArrowLeftRight className="w-5 h-5 text-blue-600" />
                    LOG IN AS ACTIVE VENDOR
                  </h3>
                  {onPurgeAllVendors && userVendors.length > 0 && (
                    <button
                      onClick={() => {
                        triggerConfirm(
                           "Purge All Store Data",
                           "Are you sure you want to delete ALL vendors, products, and clear the database? This action is permanent and cannot be undone.",
                           onPurgeAllVendors
                        );
                      }}
                      className="text-[10.5px] font-mono uppercase bg-rose-50 hover:bg-rose-100 text-rose-600 px-2 py-1 rounded-md font-bold transition flex items-center gap-1 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear All
                    </button>
                  )}
                </div>
                <p className="text-gray-400 text-xs font-sans mb-6">
                  Switch identity and enter the backend workspace of existing archive brands on this shared site.
                </p>

                 <div className="space-y-3">
                  {userVendors.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-gray-200 bg-white rounded-2xl text-gray-400 text-xs font-sans">
                      No active vendors in your directory. Register your brand store below!
                    </div>
                  ) : userVendors.map((v) => {
                    const isSelected = authVendorId === v.id;
                    return (
                      <div key={v.id} className="border border-gray-100 rounded-2xl overflow-hidden bg-white transition hover:shadow-sm">
                        <div
                          onClick={() => {
                            if (authVendorId === v.id) {
                              setAuthVendorId(null);
                            } else {
                              setAuthVendorId(v.id);
                              setAuthPasswordInput('');
                              setAuthError('');
                            }
                          }}
                          className={`w-full flex items-center justify-between p-3.5 transition text-left group cursor-pointer ${isSelected ? 'bg-zinc-50' : ''}`}
                        >
                          <div className="flex items-center gap-3">
                            <img 
                              src={v.logo} 
                              alt={v.name} 
                              className="w-9 h-9 rounded-full object-cover bg-gray-100 border border-gray-100" 
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <span className="block font-sans font-bold text-xs uppercase text-black">{v.name}</span>
                              <span className="block text-[10px] font-mono text-gray-400 font-bold uppercase truncate max-w-[200px]">{v.tagline}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {onDeleteVendor && (
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerConfirm(
                                    "Delete Vendor Store",
                                    `Are you sure you want to permanently delete "${v.name}" and all of its listed drop items? This action cannot be undone.`,
                                    () => onDeleteVendor(v.id)
                                  );
                                }}
                                className="p-1.5 hover:bg-rose-50 text-gray-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                                title="Delete Vendor Store"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </div>
                            )}
                            {isSelected ? (
                              <ChevronDown className="w-4 h-4 text-blue-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-all" />
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="p-4 bg-zinc-50 border-t border-gray-100 space-y-3">
                            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">
                              🔒 Enter Access Key for {v.name}
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="password"
                                placeholder="Access Key / Password"
                                value={authPasswordInput}
                                onChange={(e) => {
                                  setAuthPasswordInput(e.target.value);
                                  setAuthError('');
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    handleVerifyAndLogin(v);
                                  }
                                }}
                                className="flex-grow bg-white border border-zinc-200 rounded-xl px-3 py-2 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                                autoFocus
                              />
                              <button
                                onClick={() => handleVerifyAndLogin(v)}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-sans text-[10px] font-bold uppercase tracking-widest rounded-xl transition"
                              >
                                Unlock
                              </button>
                            </div>
                            {authError && (
                              <p className="text-[10px] font-mono text-red-500 font-bold">{authError}</p>
                            )}
                            <div className="text-[9px] font-mono text-zinc-400">
                              🔒 Access restricted to authorized brand administrators.
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-gray-100 text-center">
                <span className="text-[10px] font-mono uppercase text-gray-400 font-bold">
                  {vendors.length} dynamic brands loaded
                </span>
              </div>
            </div>

            {/* Box 2: Register New Brand */}
            <div className="p-8 border border-dashed border-gray-200 bg-white rounded-3xl flex flex-col justify-between items-center text-center">
              <div className="py-8">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100">
                  <Plus className="w-8 h-8 stroke-[2.5]" />
                </div>
                <h3 className="font-sans font-black text-lg text-black uppercase mb-2">
                  DEPLOY NEW BRAND
                </h3>
                <p className="text-gray-400 text-xs font-sans max-w-xs mx-auto mb-6">
                  Register your brand namespace, add custom items, and let customers purchase your grails instantly.
                </p>
                <button
                  onClick={() => {
                    setRegName('');
                    setRegTagline('');
                    setRegBio('');
                    setRegEmail('');
                    setRegLogo('');
                    setRegBanner('');
                    setShowRegisterModal(true);
                  }}
                  className="px-8 py-3.5 bg-black hover:bg-blue-600 text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition shadow-lg shadow-black/10"
                >
                  ESTABLISH BRAND NOW
                </button>
              </div>

              <div className="border-t border-gray-100 w-full pt-4">
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                  NO API KEY OR SERVER REQUIRED
                </span>
              </div>
            </div>

          </div>

          {/* Quick exit link to Shop */}
          <div className="text-center">
            <button
              onClick={() => setView('shop')}
              className="text-xs font-mono uppercase text-gray-400 hover:text-black font-bold tracking-wider underline"
            >
              ← RETURN TO SHOP CLIENT
            </button>
          </div>

        </div>

        {/* REGISTRATION MODAL */}
        <AnimatePresence>
          {showRegisterModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowRegisterModal(false)}
                className="fixed inset-0 bg-black cursor-pointer"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-lg w-full relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto text-black"
              >
                <button
                  onClick={() => setShowRegisterModal(false)}
                  className="absolute top-6 right-6 p-1 text-gray-400 hover:text-black transition"
                >
                  <X className="w-5 h-5" />
                </button>

                <h3 className="font-sans font-black text-xl text-black uppercase mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  ESTABLISH NEW BRAND
                </h3>
                <p className="text-gray-400 text-xs font-sans mb-6">
                  Set up your custom storefront directory. Your brand will instantly join the vendor directory.
                </p>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Brand / Vendor Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. PHANTOM LABS"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Tagline *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Neo-Brutalist Technical Gear Drop"
                      value={regTagline}
                      onChange={(e) => setRegTagline(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Store Bio
                    </label>
                    <textarea
                      placeholder="A brief history or design philosophy of your brand."
                      value={regBio}
                      onChange={(e) => setRegBio(e.target.value)}
                      rows={3}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Contact Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. drop@phantomlabs.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Portal Access Key (Password) *
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Create a password to secure your portal"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                        Logo Image URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="Paste unsplash link"
                        value={regLogo}
                        onChange={(e) => setRegLogo(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                        Cover Banner URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="Paste cover link"
                        value={regBanner}
                        onChange={(e) => setRegBanner(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-black text-white hover:bg-blue-600 text-xs font-sans font-black uppercase tracking-widest rounded-xl transition duration-300 mt-4"
                  >
                    DEPLOY STOREFRONT ON SHARED DOMAIN
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // Active dashboard view if logged in as a specific vendor
  return (
    <div className="bg-white text-black min-h-screen py-8" id="vendor-portal-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Vendor Top Brand Banner Block */}
        <div className="relative rounded-3xl overflow-hidden border border-gray-100 mb-8 shadow-sm">
          <div className="h-44 sm:h-52 bg-gray-100 relative">
            <img 
              src={currentVendor.banner} 
              alt={currentVendor.name} 
              className="w-full h-full object-cover filter brightness-[0.8]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          </div>

          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-center gap-4 text-white">
              <img 
                src={currentVendor.logo} 
                alt={currentVendor.name} 
                className="w-16 h-16 rounded-full object-cover border-2 border-white shrink-0 bg-gray-900" 
                referrerPolicy="no-referrer"
              />
              <div>
                <span className="text-[9px] font-mono uppercase tracking-widest text-blue-400 font-bold">
                  ACTIVE VENDOR SPACE
                </span>
                <h2 className="text-2xl sm:text-3xl font-sans font-black uppercase tracking-tight leading-none mt-1">
                  {currentVendor.name}
                </h2>
                <p className="text-gray-300 text-xs font-sans mt-1.5 italic">
                  {currentVendor.tagline}
                </p>
              </div>
            </div>

            <button
              onClick={() => onLoginAsVendor(null)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 text-[10px] font-mono uppercase tracking-widest font-black rounded-xl transition self-start sm:self-auto"
            >
              [ SWITCH VENDOR ]
            </button>
          </div>
        </div>

        {/* Dashboard Tabs bar */}
        <div className="flex border-b border-gray-100 mb-8 overflow-x-auto gap-4 scrollbar-none" id="vendor-tabs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`pb-4 px-2 font-sans text-xs uppercase font-bold tracking-widest relative whitespace-nowrap transition ${
              activeTab === 'dashboard' ? 'text-black font-black' : 'text-gray-400 hover:text-black'
            }`}
          >
            Dashboard Overview
            {activeTab === 'dashboard' && (
              <motion.div layoutId="activeVendorTabLine" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-4 px-2 font-sans text-xs uppercase font-bold tracking-widest relative whitespace-nowrap transition ${
              activeTab === 'inventory' ? 'text-black font-black' : 'text-gray-400 hover:text-black'
            }`}
          >
            Manage Inventory ({vendorProducts.length})
            {activeTab === 'inventory' && (
              <motion.div layoutId="activeVendorTabLine" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-4 px-2 font-sans text-xs uppercase font-bold tracking-widest relative whitespace-nowrap transition ${
              activeTab === 'orders' ? 'text-black font-black' : 'text-gray-400 hover:text-black'
            }`}
          >
            Fulfillment Orders ({vendorOrders.length})
            {activeTab === 'orders' && (
              <motion.div layoutId="activeVendorTabLine" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-4 px-2 font-sans text-xs uppercase font-bold tracking-widest relative whitespace-nowrap transition ${
              activeTab === 'profile' ? 'text-black font-black' : 'text-gray-400 hover:text-black'
            }`}
          >
            Brand Profile
            {activeTab === 'profile' && (
              <motion.div layoutId="activeVendorTabLine" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
        </div>

        {/* TAB 1: OVERVIEW DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fadeIn" id="vendor-dashboard-tab">
            
            {/* KPI statistics cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Total Sales Revenue</span>
                  <Coins className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-2xl font-mono font-black text-black">
                  GH₵{totalVendorSales}
                </div>
                <div className="text-[10px] font-mono text-emerald-600 font-bold mt-1.5 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +100% MARGIN GRANTED
                </div>
              </div>

              <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Secured Orders</span>
                  <ShoppingBag className="w-5 h-5 text-gray-500" />
                </div>
                <div className="text-2xl font-mono font-black text-black">
                  {vendorOrders.length}
                </div>
                <div className="text-[10px] font-mono text-gray-400 font-bold mt-1.5">
                  FROM REAL-TIME COPS
                </div>
              </div>

              <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Fulfillment Rate</span>
                  <Truck className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-2xl font-mono font-black text-black">
                  {vendorOrders.length > 0 
                    ? `${Math.round((vendorOrders.filter(o => !o.fulfillmentStatuses?.some(s => s.status === 'Pending')).length / vendorOrders.length) * 100)}%`
                    : '100%'}
                </div>
                <div className="text-[10px] font-mono text-gray-400 font-bold mt-1.5">
                  SHIPPED ON-TIME VALUE
                </div>
              </div>

              <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">Brand Wallet Balance</span>
                  <Settings className="w-5 h-5 text-gray-400 animate-spin-slow" />
                </div>
                <div className="text-2xl font-mono font-black text-black">
                  GH₵{(currentVendor.balance || 0) + totalVendorSales}
                </div>
                <div className="text-[10px] font-mono text-gray-400 font-bold mt-1.5 flex items-center gap-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  FULLY SECURED IN WALLET
                </div>
              </div>

            </div>

            {/* Visual Analytics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="vendor-analytics-dashboard">
              
              {/* Sales Revenue Area Chart */}
              <div className="lg:col-span-7 p-6 border border-gray-100 bg-white rounded-3xl shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">PROCEEDS TRACKER</span>
                      <h3 className="font-sans font-black text-sm uppercase text-black">DAILY SALES TRENDS</h3>
                    </div>
                    <span className="text-[9px] font-mono text-gray-400 font-bold bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full uppercase">
                      7-Day Window
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs font-sans mb-6">
                    Live telemetry detailing virtual checkout orders and historical drop performance.
                  </p>
                </div>
                
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                        dy={8}
                      />
                      <YAxis 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        tickFormatter={(value) => `GH₵${value}`}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area 
                        type="monotone" 
                        dataKey="Sales Revenue" 
                        stroke="#2563eb" 
                        strokeWidth={2} 
                        fillOpacity={1} 
                        fill="url(#salesGrad)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Inventory Bar Chart */}
              <div className="lg:col-span-5 p-6 border border-gray-100 bg-white rounded-3xl shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">STOCK ANALYSIS</span>
                      <h3 className="font-sans font-black text-sm uppercase text-black">INVENTORY LEVELS</h3>
                    </div>
                    <span className="text-[9px] font-mono text-gray-400 font-bold bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full uppercase">
                      {vendorProducts.length} SKU drops
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs font-sans mb-6">
                    In-stock product availability counts per archive release drop.
                  </p>
                </div>

                <div className="h-64 w-full">
                  {inventoryChartData.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 text-xs font-sans py-12">
                      <Inbox className="w-10 h-10 text-gray-200 mb-2" />
                      No items found in your brand inventory.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={inventoryChartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="name" 
                          stroke="#94a3b8" 
                          fontSize={9} 
                          tickLine={false} 
                          axisLine={false}
                          dy={8}
                        />
                        <YAxis 
                          stroke="#94a3b8" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false}
                        />
                        <Tooltip content={<CustomBarTooltip />} />
                        <Bar 
                          dataKey="Stock Count" 
                          fill="#0f172a" 
                          radius={[4, 4, 0, 0]} 
                          maxBarSize={40}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>

            {/* Visual Monthly Earnings & Payouts Section */}
            <div className="p-6 lg:p-8 border border-gray-100 bg-white rounded-3xl shadow-sm space-y-8 animate-fadeIn" id="vendor-monthly-earnings-summary">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">FINANCIAL INSIGHTS</span>
                  <h3 className="font-sans font-black text-lg uppercase text-black">MONTHLY EARNINGS & PAYOUTS</h3>
                  <p className="text-gray-400 text-xs font-sans mt-1">
                    Settled earnings (Delivered items) versus pending payouts (Pending, Preparing, and Dispatched items).
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-2xl flex items-center gap-2">
                    <span className="w-2 h-2 bg-zinc-900 rounded-full" />
                    <span className="text-[10px] font-mono font-bold uppercase text-gray-500">SETTLED: GH₵{totalSettledEarnings}</span>
                  </div>
                  <div className="px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-2xl flex items-center gap-2">
                    <span className="w-2 h-2 bg-amber-500 rounded-full" />
                    <span className="text-[10px] font-mono font-bold uppercase text-gray-500">PENDING: GH₵{totalPendingPayouts}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Chart Column */}
                <div className="lg:col-span-8">
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="name" 
                          stroke="#94a3b8" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false} 
                          dy={8}
                        />
                        <YAxis 
                          stroke="#94a3b8" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false}
                          tickFormatter={(value) => `GH₵${value}`}
                        />
                        <Tooltip content={<CustomMonthlyTooltip />} />
                        <Legend 
                          verticalAlign="top" 
                          height={36} 
                          iconType="circle" 
                          iconSize={6} 
                          wrapperStyle={{ fontSize: 10, fontFamily: 'monospace', textTransform: 'uppercase' }} 
                        />
                        <Bar 
                          dataKey="Settled Earnings" 
                          stackId="a" 
                          fill="#0f172a" 
                          radius={[0, 0, 0, 0]} 
                          maxBarSize={45}
                        />
                        <Bar 
                          dataKey="Pending Payouts" 
                          stackId="a" 
                          fill="#f59e0b" 
                          radius={[4, 4, 0, 0]} 
                          maxBarSize={45}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Sidebar Metrics and Transfer Action */}
                <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-gray-100 pt-6 lg:pt-0 lg:pl-8">
                  <div className="space-y-6">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-bold">PAYOUT METRICS</span>
                      <h4 className="font-sans font-bold text-xs uppercase text-black mt-0.5">Brand Wallet Summary</h4>
                    </div>

                    <div className="space-y-4">
                      {/* Settled Earnings Row */}
                      <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                            <Shield className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block text-[9px] font-mono text-gray-400 font-bold uppercase">Settled Balance</span>
                            <span className="block text-sm font-mono font-black text-emerald-800">GH₵{totalSettledEarnings}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono text-emerald-700 font-bold bg-emerald-100/60 px-2 py-0.5 rounded-full uppercase">Ready</span>
                      </div>

                      {/* Pending Payouts Row */}
                      <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="block text-[9px] font-mono text-gray-400 font-bold uppercase">Escrow Hold</span>
                            <span className="block text-sm font-mono font-black text-amber-800">GH₵{totalPendingPayouts}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono text-amber-700 font-bold bg-amber-100/60 px-2 py-0.5 rounded-full uppercase animate-pulse">Pending</span>
                      </div>
                    </div>

                    {/* Mini progress tracker */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-mono text-gray-400 font-bold uppercase">
                        <span>Payout Ratio</span>
                        <span className="text-black font-black">
                          {totalSettledEarnings + totalPendingPayouts > 0 
                            ? `${Math.round((totalSettledEarnings / (totalSettledEarnings + totalPendingPayouts)) * 100)}% Settled`
                            : '100% Settled'}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden flex">
                        <div 
                          className="bg-zinc-900 h-full transition-all duration-500" 
                          style={{ 
                            width: `${totalSettledEarnings + totalPendingPayouts > 0 
                              ? (totalSettledEarnings / (totalSettledEarnings + totalPendingPayouts)) * 100 
                              : 100}%` 
                          }} 
                        />
                        <div 
                          className="bg-amber-400 h-full transition-all duration-500" 
                          style={{ 
                            width: `${totalSettledEarnings + totalPendingPayouts > 0 
                              ? (totalPendingPayouts / (totalSettledEarnings + totalPendingPayouts)) * 100 
                              : 0}%` 
                          }} 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-50">
                    <button
                      onClick={() => {
                        if (totalSettledEarnings <= 0) {
                          alert("Your brand settled balance is currently zero. Payout transfers require a non-zero settled balance.");
                          return;
                        }
                        setIsPayoutRequesting(true);
                        setPayoutSuccessMsg('');
                        setTimeout(() => {
                          setIsPayoutRequesting(false);
                          setPayoutSuccessMsg(`Successfully initiated instant transfer of GH₵${totalSettledEarnings} to your registered Merchant Account (MoMo / Bank)!`);
                        }, 1800);
                      }}
                      disabled={isPayoutRequesting || totalSettledEarnings <= 0}
                      className="w-full py-3 bg-black hover:bg-zinc-850 disabled:bg-gray-150 disabled:text-gray-400 text-white font-sans text-[11px] uppercase font-bold tracking-widest rounded-2xl transition flex items-center justify-center gap-2"
                    >
                      {isPayoutRequesting ? (
                        <>
                          <Settings className="w-4 h-4 animate-spin" />
                          <span>SECURELY PROCESSING...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          <span>INITIATE PAYOUT TRANSFER</span>
                          <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                        </>
                      )}
                    </button>
                    
                    <AnimatePresence>
                      {payoutSuccessMsg && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl text-[10.5px] font-sans text-emerald-800 leading-normal flex items-start gap-2"
                        >
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{payoutSuccessMsg}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

            {/* Main grid: Left (Recent sales orders), Right (Hot products list) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left: Fulfillment Orders List */}
              <div className="lg:col-span-8 p-6 border border-gray-100 bg-white rounded-3xl shadow-sm">
                <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-5">
                  <div>
                    <h3 className="font-sans font-black text-sm uppercase text-black">
                      RECENT BRAND ORDERS
                    </h3>
                    <p className="text-[10px] font-mono text-gray-400 font-bold mt-0.5">
                      ONLY ORDERS CONTAINING YOUR DESIGNER ITEMS
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-mono text-blue-600 hover:underline uppercase"
                  >
                    View All
                  </button>
                </div>

                {vendorOrders.length === 0 ? (
                  <div className="py-16 text-center text-gray-400 text-xs font-sans">
                    <Inbox className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    No customer orders has been submitted containing your brand pieces yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {vendorOrders.slice(0, 4).map((order) => {
                      const vendorItems = order.items.filter(item => item.product.vendorId === currentVendor.id);
                      const vendorTotal = vendorItems.reduce((acc, i) => acc + (i.product.price * i.quantity), 0);
                      
                      return (
                        <div key={order.id} className="p-4 bg-gray-50/50 border border-gray-100 rounded-2xl flex flex-col sm:flex-row justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-black text-blue-600">{order.id}</span>
                              <span className="text-[9px] font-mono text-gray-400 font-bold uppercase">{order.date}</span>
                            </div>
                            <div className="text-xs text-gray-600 font-sans font-medium">
                              Customer: <span className="text-black font-bold">{order.shipping.fullName}</span>, {order.shipping.city}
                            </div>
                            <div className="space-y-1 mt-2">
                              {vendorItems.map((item, idx) => {
                                const currentStatus = order.fulfillmentStatuses?.find(
                                  fs => fs.productId === item.product.id && fs.size === item.selectedSize
                                )?.status || 'Pending';

                                return (
                                  <div key={idx} className="text-[11px] text-gray-500 font-sans flex items-center gap-2">
                                    <span className="font-bold text-black uppercase">{item.product.name}</span> 
                                    <span className="font-mono font-bold text-xs bg-gray-100 text-black px-1.5 py-0.5 rounded">
                                      {item.selectedSize}
                                    </span>
                                    <span>x{item.quantity}</span>
                                    <span className={`inline-block px-1.5 py-0.5 text-[8px] font-mono font-bold rounded uppercase ${
                                      currentStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-600' :
                                      currentStatus === 'Dispatched' ? 'bg-blue-50 text-blue-600' :
                                      currentStatus === 'Preparing' ? 'bg-amber-50 text-amber-600' :
                                      'bg-gray-100 text-gray-500'
                                    }`}>
                                      {currentStatus}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="sm:text-right flex sm:flex-col justify-between items-center sm:items-end gap-1 shrink-0 border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0">
                            <span className="text-[9px] font-mono text-gray-400 font-bold uppercase block">
                              YOUR REVENUE SHARE
                            </span>
                            <span className="font-mono text-sm font-black text-black block">
                              GH₵{vendorTotal}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Quick brand information/stats and switches */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Brand performance info card */}
                <div className="p-6 border border-gray-100 bg-gray-50/50 rounded-3xl shadow-sm text-center">
                  <div className="w-12 h-12 bg-blue-50 border border-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Building className="w-6 h-6" />
                  </div>
                  <h4 className="font-sans font-black text-xs text-black uppercase mb-1">
                    Store Directory Profile
                  </h4>
                  <p className="text-[11px] text-gray-500 font-sans leading-relaxed mb-4">
                    Your products are currently active and discoverable on the main homepage and the Grails catalogue.
                  </p>
                  <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3.5 text-left">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-sans">Active Vault Items</span>
                      <span className="font-mono font-bold text-black">{vendorProducts.length} drops</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-sans">Joined Protocol</span>
                      <span className="font-mono font-bold text-black">{currentVendor.joinedDate}</span>
                    </div>
                  </div>
                </div>

                {/* Return button */}
                <button
                  onClick={() => setView('shop')}
                  className="w-full py-4 bg-black hover:bg-blue-600 text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition shadow-md flex items-center justify-center gap-2"
                >
                  <Globe className="w-4 h-4" />
                  LAUNCH SHOP CLIENT
                </button>

              </div>

            </div>

          </div>
        )}

        {/* TAB 2: INVENTORY CATALOGUE */}
        {activeTab === 'inventory' && (
          <div className="space-y-6 animate-fadeIn" id="vendor-inventory-tab">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <h3 className="font-sans font-black text-sm uppercase text-black">
                  MANAGE CATALOGUE DROPS
                </h3>
                <p className="text-[10px] font-mono text-gray-400 font-bold mt-0.5 uppercase">
                  Deploy or archive your customized premium designs
                </p>
              </div>

              <button
                onClick={handleOpenAddModal}
                className="inline-flex items-center gap-2 px-5 py-3 bg-black text-white hover:bg-blue-600 text-xs font-sans font-black uppercase tracking-widest rounded-xl transition shadow-lg shadow-black/10 self-start sm:self-auto"
                id="vendor-add-grail-btn"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                ADD NEW GRAIL DROP
              </button>
            </div>

            {vendorProducts.length === 0 ? (
              <div className="py-24 text-center border border-dashed border-gray-200 bg-gray-50/50 rounded-3xl" id="vendor-empty-inventory">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h4 className="font-sans font-bold text-base text-black uppercase mb-1">NO ACTIVE COUTURE</h4>
                <p className="text-gray-400 text-xs font-sans max-w-sm mx-auto mb-6">
                  You haven't added any streetwear designs to your inventory yet. Drop your first item now!
                </p>
                <button
                  onClick={handleOpenAddModal}
                  className="px-6 py-3 bg-black hover:bg-blue-600 text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition"
                >
                  DROP FIRST GRAIL
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="vendor-inventory-grid">
                {vendorProducts.map((p) => (
                  <div key={p.id} className="group bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col h-full">
                    
                    {/* Image stage */}
                    <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden shrink-0">
                      <img 
                        src={p.images[0]} 
                        alt={p.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                        <span className="px-2 py-0.5 bg-black/85 text-white font-mono text-[8px] font-bold uppercase rounded">
                          {p.category}
                        </span>
                        {p.originalPrice && (
                          <span className="px-2 py-0.5 bg-rose-500 text-white font-mono text-[8px] font-bold uppercase rounded">
                            SALE
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Meta information body */}
                    <div className="p-4 flex flex-col flex-grow">
                      <h4 className="font-sans font-bold text-xs tracking-wider text-black uppercase line-clamp-1 mb-1">
                        {p.name}
                      </h4>
                      <div className="flex justify-between items-baseline mt-auto pt-4 border-t border-gray-100">
                        <div className="space-x-1.5 font-mono text-xs font-black text-black">
                          <span>GH₵{p.price}</span>
                          {p.originalPrice && <span className="text-gray-400 line-through font-normal text-[10px]">GH₵{p.originalPrice}</span>}
                        </div>

                        {/* Actions drop menu block */}
                        <div className="flex gap-2.5">
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 border border-gray-100 rounded-lg transition"
                            title="Edit Drop"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              triggerConfirm(
                                "Remove Product Drop",
                                `Are you sure you want to remove "${p.name}"? This will withdraw it from the live catalogue.`,
                                () => onDeleteProduct(p.id)
                              );
                            }}
                            className="p-1.5 bg-gray-50 hover:bg-rose-50 text-gray-500 hover:text-rose-600 border border-gray-100 rounded-lg transition"
                            title="Archive / Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FULFILLMENT TRACKER */}
        {activeTab === 'orders' && (
          <div className="space-y-6 animate-fadeIn" id="vendor-fulfillment-tab">
            <div>
              <h3 className="font-sans font-black text-sm uppercase text-black">
                FULFILLMENT LOGISTICS HUB
              </h3>
              <p className="text-[10px] font-mono text-gray-400 font-bold mt-0.5 uppercase">
                Update shipping status and dispatch receipt tracking for customer orders
              </p>
            </div>

            {vendorOrders.length === 0 ? (
              <div className="py-24 text-center border border-dashed border-gray-200 bg-gray-50/50 rounded-3xl">
                <Truck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h4 className="font-sans font-bold text-base text-black uppercase mb-1">NO DISPATCH SCHEDULE</h4>
                <p className="text-gray-400 text-xs font-sans max-w-sm mx-auto">
                  No products from your label have been purchased in customer transactions yet. Once an order is secured, you will manage shipping here.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {vendorOrders.map((order) => {
                  const vendorItems = order.items.filter(item => item.product.vendorId === currentVendor.id);
                  
                  return (
                    <div key={order.id} className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm" id={`fulfillment-order-card-${order.id}`}>
                      
                      {/* Top Header Row */}
                      <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 text-xs">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono font-black text-blue-600 text-sm uppercase">{order.id}</span>
                          <span className="text-[10px] font-mono text-gray-400 font-bold uppercase">{order.date}</span>
                          <span className="h-4 w-px bg-gray-200 hidden sm:block" />
                          <span className="text-gray-500 font-sans">
                            Despatch to: <span className="text-black font-bold uppercase">{order.shipping.fullName}</span> ({order.shipping.city}, {order.shipping.country})
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-400 font-mono text-[10px] font-bold uppercase">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          <span>{order.shipping.email}</span>
                        </div>
                      </div>

                      {/* Items table */}
                      <div className="p-6 divide-y divide-gray-100">
                        {vendorItems.map((item, index) => {
                          const currentStatus = order.fulfillmentStatuses?.find(
                            fs => fs.productId === item.product.id && fs.size === item.selectedSize
                          )?.status || 'Pending';

                          return (
                            <div key={index} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                              <div className="flex items-center gap-4 min-w-0">
                                <img 
                                  src={item.product.images[0]} 
                                  alt={item.product.name} 
                                  className="w-12 h-16 rounded-lg object-cover bg-gray-50 border border-gray-100 shrink-0" 
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0">
                                  <h4 className="font-sans font-bold text-xs uppercase text-black truncate max-w-[320px]">
                                    {item.product.name}
                                  </h4>
                                  <div className="flex items-center gap-3 text-[10px] font-mono text-gray-400 font-bold uppercase mt-1">
                                    <span>Size: <span className="text-black font-black">{item.selectedSize}</span></span>
                                    <span>Color: <span className="text-black font-black">{item.selectedColor.name}</span></span>
                                    <span>Qty: <span className="text-black font-black">{item.quantity}</span></span>
                                    <span>Price: <span className="text-black font-black">GH₵{item.product.price}</span></span>
                                  </div>
                                </div>
                              </div>

                              {/* Status controller selector */}
                              <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto border-t sm:border-none border-gray-50 pt-3 sm:pt-0">
                                <div className="text-right hidden sm:block">
                                  <span className="text-[9px] font-mono text-gray-400 font-bold uppercase">Item Shipment Status</span>
                                  <span className={`block text-xs font-sans font-bold uppercase mt-0.5 ${
                                    currentStatus === 'Delivered' ? 'text-emerald-600' :
                                    currentStatus === 'Dispatched' ? 'text-blue-600' :
                                    currentStatus === 'Preparing' ? 'text-amber-600' :
                                    'text-gray-400'
                                  }`}>
                                    {currentStatus}
                                  </span>
                                </div>

                                <div className="relative flex-grow sm:flex-grow-0">
                                  <select
                                    value={currentStatus}
                                    onChange={(e) => onUpdateFulfillment(order.id, item.product.id, item.selectedSize, item.selectedColor.name, e.target.value as OrderItemFulfillment['status'])}
                                    className="w-full sm:w-44 bg-gray-50 hover:bg-gray-100 border border-gray-100 hover:border-gray-300 rounded-xl px-3 py-2 text-xs text-black font-mono uppercase font-bold focus:outline-none cursor-pointer transition"
                                  >
                                    <option value="Pending">🕒 Pending</option>
                                    <option value="Preparing">📦 Preparing</option>
                                    <option value="Dispatched">🚚 Dispatched</option>
                                    <option value="Delivered">✅ Delivered</option>
                                  </select>
                                </div>
                              </div>

                            </div>
                          );
                        })}
                      </div>

                      {/* Bottom Destination Card footer */}
                      <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 text-[11px] text-gray-500 font-sans flex flex-col sm:flex-row justify-between gap-3">
                        <div>
                          <strong>Recipient Phone:</strong> {order.shipping.phone || 'N/A'}
                        </div>
                        <div>
                          <strong>Street Address:</strong> {order.shipping.address}, {order.shipping.postalCode}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: STORE PROFILE EDIT */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto p-6 border border-gray-100 bg-white rounded-3xl shadow-sm animate-fadeIn" id="vendor-profile-tab">
            <div className="pb-4 border-b border-gray-100 mb-6">
              <h3 className="font-sans font-black text-sm uppercase text-black">
                BRAND WORKSPACE SETTINGS
              </h3>
              <p className="text-[10px] font-mono text-gray-400 font-bold mt-0.5 uppercase">
                Customize your public cover, tagline, bio, and visual icons
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Brand Logo Image URL
                  </label>
                  <input
                    type="url"
                    value={editLogo}
                    onChange={(e) => setEditLogo(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    placeholder="https://images.unsplash.com/..."
                  />
                  <span className="block text-[9px] font-sans text-gray-400 mt-1">Recommended size: 150x150 square</span>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Brand Cover Banner URL
                  </label>
                  <input
                    type="url"
                    value={editBanner}
                    onChange={(e) => setEditBanner(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    placeholder="https://images.unsplash.com/..."
                  />
                  <span className="block text-[9px] font-sans text-gray-400 mt-1">Recommended size: 1200x400 landscape</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                  Slogan / Tagline *
                </label>
                <input
                  type="text"
                  required
                  value={editTagline}
                  onChange={(e) => setEditTagline(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                  About the Designer / Collective Bio
                </label>
                <textarea
                  rows={4}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                  Support / Business Contact Email *
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-black text-white hover:bg-blue-600 text-xs font-sans font-black uppercase tracking-widest rounded-xl transition duration-300 mt-2"
              >
                SAVE STOREFRONT SETTINGS
              </button>

            </form>
          </div>
        )}

      </div>

      {/* CREATE & EDIT GRAIL MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="fixed inset-0 bg-black cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-xl w-full relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto text-black"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-6 right-6 p-1 text-gray-400 hover:text-black transition"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-sans font-black text-xl text-black uppercase mb-1 flex items-center gap-2">
                {editingProduct ? <Edit2 className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
                {editingProduct ? 'EDIT DESIGN DETAILS' : 'DEPLOY NEW GRAIL DROP'}
              </h3>
              <p className="text-gray-400 text-xs font-sans mb-6 uppercase tracking-wider text-[10px]">
                {editingProduct ? `Drop Code: ${editingProduct.id}` : 'Create a custom streetwear file and list on shared catalog'}
              </p>

              <form onSubmit={handleSaveProduct} className="space-y-5">
                
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Couture Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CORE OVERSIZED DISTRESSED HOODIE"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Price (GHS) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Original Price (GHS)
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="e.g. 150"
                      value={prodOrigPrice}
                      onChange={(e) => setProdOrigPrice(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                      Category *
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    >
                      <option>Outerwear</option>
                      <option>Tops</option>
                      <option>Pants</option>
                      <option>Footwear</option>
                      <option>Accessories</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Couture Description *
                  </label>
                  <textarea
                    required
                    placeholder="Provide description about fabric weight, drape, cut, fit and design elements."
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    rows={3}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans resize-none"
                  />
                </div>

                {/* Sizing list checkboxes */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Available Sizing Sizes *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "One Size"].map((size) => {
                      const isSelected = prodSizes.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSizeSelection(size)}
                          className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition ${
                            isSelected 
                              ? 'bg-black border-black text-white' 
                              : 'bg-gray-50 border-gray-100 text-gray-500 hover:border-gray-300'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom list of bullet point details */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Couture Bullet Details (one line per point)
                  </label>
                  <textarea
                    placeholder="e.g. 100% loopback premium cotton&#10;Made in Portugal&#10;Waterproof double stitch zippers"
                    value={prodDetails}
                    onChange={(e) => setProdDetails(e.target.value)}
                    rows={3}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans resize-none"
                  />
                </div>

                {/* Simple Tags */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="STREETWEAR, HEAVYWEIGHT, NEW, LIMITED"
                    value={prodTags}
                    onChange={(e) => setProdTags(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                  />
                </div>

                {/* Images management */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-gray-400 mb-1.5 font-bold">
                    Image URLs
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Paste any premium unsplash image URL..."
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      className="flex-grow bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-black focus:outline-none focus:border-blue-600 font-sans"
                    />
                    <button
                      type="button"
                      onClick={handleAddImage}
                      className="px-4 py-2 bg-black hover:bg-blue-600 text-white rounded-xl text-xs font-mono uppercase font-black transition"
                    >
                      Add Image
                    </button>
                  </div>
                  
                  {prodImages.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {prodImages.map((img, i) => (
                        <div key={i} className="relative aspect-square rounded-xl bg-gray-100 border border-gray-100 overflow-hidden">
                          <img src={img} alt="Drop Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(i)}
                            className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <span className="block text-[9px] font-sans text-gray-400 mt-1.5">
                    * If you leave images empty, default premium streetwear stock photos fit for your category will automatically load.
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-black text-white hover:bg-blue-600 text-xs font-sans font-black uppercase tracking-widest rounded-xl transition duration-300 mt-2"
                >
                  {editingProduct ? 'SAVE AMENDMENTS' : 'DEPLOY DESIGN TO LIVE CATALOGUE'}
                </button>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Confirmation Modal */}
      <AnimatePresence>
        {confirmConfig && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 relative overflow-hidden"
            >
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-2">
                  <h3 className="font-sans font-black text-sm uppercase text-gray-950 tracking-wide">
                    {confirmConfig.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {confirmConfig.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setConfirmConfig(null)}
                  className="flex-grow py-3 px-4 border border-gray-100 hover:bg-gray-50 text-gray-600 rounded-xl text-xs font-mono uppercase font-black tracking-wider transition cursor-pointer"
                >
                  No, Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmConfig.onConfirm();
                    setConfirmConfig(null);
                  }}
                  className="flex-grow py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-mono uppercase font-black tracking-wider transition cursor-pointer"
                >
                  Yes, Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
