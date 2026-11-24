import React, { useState, useMemo, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Alert,
  Image,
  Animated,
  Easing,
} from 'react-native';

const INITIAL_PRODUCTS = [
  {
    id: 'water',
    name: '冰镇矿泉水',
    category: '饮料',
    price: 5,
    stock: 12,
    description: '清爽解渴，补充能量。',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cola',
    name: '冰爽可乐',
    category: '饮料',
    price: 8,
    stock: 8,
    description: '经典汽水，冰爽一口。',
    image: 'https://images.unsplash.com/photo-1542444459-db84f7de3e87?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'chips',
    name: '薯片',
    category: '零食',
    price: 12,
    stock: 6,
    description: '咸香酥脆，零食首选。',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'sandwich',
    name: '三明治',
    category: '轻食',
    price: 18,
    stock: 4,
    description: '午餐快选，随时补充能量。',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'coffee',
    name: '冰咖啡',
    category: '饮料',
    price: 15,
    stock: 5,
    description: '提神醒脑，工作学习好搭档。',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'nuts',
    name: '坚果礼包',
    category: '零食',
    price: 20,
    stock: 6,
    description: '营养丰富，小零食首选。',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  },
];

const VIEWS = [
  { key: 'products', label: '商品展示' },
  { key: 'cart', label: '购物车' },
  { key: 'inventory', label: '库存管理' },
];

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState({});
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('products');
  const [category, setCategory] = useState('全部');
  const [isPaying, setIsPaying] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  const categories = useMemo(
    () => ['全部', ...new Set(products.map((item) => item.category))],
    [products],
  );

  const filteredProducts = useMemo(
    () =>
      category === '全部'
        ? products
        : products.filter((item) => item.category === category),
    [products, category],
  );

  const cartEntries = useMemo(
    () =>
      Object.entries(cart)
        .map(([productId, quantity]) => {
          const product = products.find((item) => item.id === productId);
          return product ? { ...product, quantity } : null;
        })
        .filter(Boolean),
    [cart, products],
  );

  const cartTotal = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartEntries],
  );

  const totalItems = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.quantity, 0),
    [cartEntries],
  );

  const handleAddToCart = (productId) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    const currentQty = cart[productId] || 0;

    if (currentQty >= product.stock) {
      Alert.alert('库存不足', '当前库存不足，无法加入购物车。');
      return;
    }

    setCart((prev) => ({
      ...prev,
      [productId]: currentQty + 1,
    }));
  };

  const handleUpdateQuantity = (productId, delta) => {
    const currentQty = cart[productId] || 0;
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    const nextQty = currentQty + delta;

    if (nextQty <= 0) {
      setCart((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      return;
    }

    if (nextQty > product.stock) {
      Alert.alert('库存不足', '购物车数量不能超过当前库存。');
      return;
    }

    setCart((prev) => ({
      ...prev,
      [productId]: nextQty,
    }));
  };

  const animatePayment = (onComplete) => {
    progress.setValue(0);
    setIsPaying(true);
    Animated.timing(progress, {
      toValue: 1,
      duration: 1400,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start(() => {
      setIsPaying(false);
      onComplete();
    });
  };

  const handleCheckout = () => {
    if (isPaying) return;

    if (cartEntries.length === 0) {
      Alert.alert('购物车为空', '请先添加商品到购物车再结算。');
      return;
    }

    const oversold = cartEntries.find((item) => item.quantity > item.stock);
    if (oversold) {
      Alert.alert('库存不足', `${oversold.name} 的购买数量超过库存，请修改数量。`);
      return;
    }

    animatePayment(() => {
      const newProducts = products.map((item) => {
        const quantity = cart[item.id] || 0;
        return {
          ...item,
          stock: item.stock - quantity,
        };
      });

      const order = {
        id: `order_${Date.now()}`,
        items: cartEntries,
        total: cartTotal,
        createdAt: new Date().toLocaleString(),
      };

      setProducts(newProducts);
      setOrders((prev) => [order, ...prev]);
      setCart({});
      setView('cart');
      Alert.alert('支付成功', `付款 ${cartTotal} 元，自动贩卖机已为您出货。`);
    });
  };

  const handleRestock = (productId, amount = 5) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, stock: item.stock + amount }
          : item,
      ),
    );
  };

  const handleRestockAll = () => {
    setProducts((prev) => prev.map((item) => ({ ...item, stock: item.stock + 6 })));
    Alert.alert('补货完成', '所有商品已补货。');
  };

  const renderCategory = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        category === item && styles.categoryButtonActive,
      ]}
      onPress={() => setCategory(item)}
    >
      <Text
        style={[
          styles.categoryText,
          category === item && styles.categoryTextActive,
        ]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }) => {
    const isSoldOut = item.stock <= 0;
    return (
      <View style={styles.card}>
        <Image source={{ uri: item.image }} style={styles.productImage} />
        <View style={styles.row}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productPrice}>{item.price} 元</Text>
        </View>
        <Text style={styles.productCategory}>{item.category}</Text>
        <Text style={styles.productDesc}>{item.description}</Text>
        <View style={styles.row}> 
          <Text style={styles.stockText}>
            库存: {item.stock} {isSoldOut ? '（已售罄）' : ''}
          </Text>
          <TouchableOpacity
            style={[styles.actionButton, isSoldOut && styles.actionButtonDisabled]}
            onPress={() => handleAddToCart(item.id)}
            disabled={isSoldOut}
          >
            <Text style={styles.actionText}>{isSoldOut ? '售罄' : '加入购物车'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderCartItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{item.price} 元</Text>
      </View>
      <Text style={styles.productDesc}>小计：{item.price * item.quantity} 元</Text>
      <View style={styles.cartRow}>
        <View style={styles.quantityControl}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleUpdateQuantity(item.id, -1)}
          >
            <Text style={styles.quantityText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantityLabel}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleUpdateQuantity(item.id, 1)}
          >
            <Text style={styles.quantityText}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.stockText}>库存 {item.stock}</Text>
      </View>
    </View>
  );

  const renderInventoryItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{item.stock} 件</Text>
      </View>
      <Text style={styles.productCategory}>{item.category}</Text>
      <Text style={styles.productDesc}>{item.description}</Text>
      <TouchableOpacity
        style={styles.smallButton}
        onPress={() => handleRestock(item.id, 3)}
      >
        <Text style={styles.smallButtonText}>补货 +3</Text>
      </TouchableOpacity>
    </View>
  );

  const renderOrders = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>最近订单</Text>
      {orders.length === 0 ? (
        <Text style={styles.emptyText}>暂无订单记录，可先下单体验。</Text>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <Text style={styles.orderTitle}>{order.createdAt}</Text>
            <Text style={styles.orderTotal}>总价：{order.total} 元</Text>
            <Text style={styles.orderItems}>商品：{order.items.map((item) => `${item.name} x${item.quantity}`).join('，')}</Text>
          </View>
        ))
      )}
    </View>
  );

  const progressBarWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>自动贩卖机</Text>
      <View style={styles.tabBar}>
        {VIEWS.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.tabButton,
              view === option.key && styles.tabButtonActive,
            ]}
            onPress={() => setView(option.key)}
          >
            <Text
              style={[
                styles.tabText,
                view === option.key && styles.tabTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === 'products' && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>选择商品</Text>
            <Text style={styles.sectionHint}>购物车 {totalItems} 件，共 {cartTotal} 元</Text>
          </View>
          <FlatList
            data={categories}
            horizontal
            renderItem={renderCategory}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          />
          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => item.id}
            renderItem={renderProduct}
            contentContainerStyle={styles.list}
          />
          <TouchableOpacity style={styles.checkoutButton} onPress={() => setView('cart')}>
            <Text style={styles.checkoutText}>查看购物车</Text>
          </TouchableOpacity>
        </View>
      )}

      {view === 'cart' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>我的购物车</Text>
          {cartEntries.length === 0 ? (
            <Text style={styles.emptyText}>购物车为空，去选购商品吧。</Text>
          ) : (
            <FlatList
              data={cartEntries}
              keyExtractor={(item) => item.id}
              renderItem={renderCartItem}
              contentContainerStyle={styles.list}
            />
          )}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryText}>总计：{cartTotal} 元</Text>
            <TouchableOpacity
              style={[styles.payButton, isPaying && styles.payButtonDisabled]}
              onPress={handleCheckout}
              disabled={isPaying}
            >
              <Text style={styles.payButtonText}>{isPaying ? '处理中...' : '立即支付'}</Text>
            </TouchableOpacity>
          </View>
          {renderOrders()}
        </View>
      )}

      {view === 'inventory' && (
        <ScrollView contentContainerStyle={styles.section}>
          <View style={styles.rowSpace}>
            <Text style={styles.sectionTitle}>库存管理</Text>
            <TouchableOpacity style={styles.smallButton} onPress={handleRestockAll}>
              <Text style={styles.smallButtonText}>全部补货</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={products}
            keyExtractor={(item) => item.id}
            renderItem={renderInventoryItem}
            contentContainerStyle={styles.list}
          />
          {renderOrders()}
        </ScrollView>
      )}

      {isPaying && (
        <View style={styles.paymentOverlay} pointerEvents="none">
          <View style={styles.paymentCard}>
            <Text style={styles.paymentTitle}>正在支付</Text>
            <Text style={styles.paymentSubtitle}>请稍候，正在出货...</Text>
            <View style={styles.progressBackground}>
              <Animated.View
                style={[styles.progressFill, { width: progressBarWidth }]}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e1421',
    paddingTop: 48,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#f5f7fb',
    marginBottom: 16,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  tabButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#1c2435',
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#4f7fff',
  },
  tabText: {
    color: '#c7d1ff',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  section: {
    flex: 1,
    paddingBottom: 24,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 6,
  },
  sectionHint: {
    color: '#a9b0d1',
  },
  categoryList: {
    paddingBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 999,
    backgroundColor: '#1f2945',
  },
  categoryButtonActive: {
    backgroundColor: '#4f7fff',
  },
  categoryText: {
    color: '#c7d1ff',
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#ffffff',
  },
  list: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#17203a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  productImage: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: '#27304a',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rowSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#eef2ff',
    flexShrink: 1,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#7dd3fc',
  },
  productCategory: {
    color: '#8fb3d9',
    marginBottom: 6,
    fontWeight: '600',
  },
  productDesc: {
    color: '#cbd5e1',
    lineHeight: 20,
    marginBottom: 8,
  },
  stockText: {
    color: '#94a3b8',
  },
  actionButton: {
    backgroundColor: '#4f7fff',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  actionButtonDisabled: {
    backgroundColor: '#394363',
  },
  actionText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  checkoutButton: {
    marginTop: 8,
    backgroundColor: '#2b5df5',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkoutText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2945',
    borderRadius: 999,
  },
  quantityButton: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 20,
    color: '#eef2ff',
    fontWeight: '700',
  },
  quantityLabel: {
    width: 38,
    textAlign: 'center',
    color: '#dbeafe',
    fontWeight: '700',
  },
  cartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryCard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#1b2340',
  },
  summaryText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 12,
  },
  payButton: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  payButtonDisabled: {
    backgroundColor: '#1d6b4e',
  },
  payButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  smallButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#334155',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  smallButtonText: {
    color: '#cbd5e1',
    fontWeight: '700',
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 22,
  },
  orderCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#19223b',
  },
  orderTitle: {
    color: '#f8fafc',
    fontWeight: '700',
    marginBottom: 6,
  },
  orderTotal: {
    color: '#7dd3fc',
    marginBottom: 4,
  },
  orderItems: {
    color: '#cbd5e1',
    lineHeight: 20,
  },
  paymentOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(14,20,33,0.84)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  paymentCard: {
    width: '100%',
    maxWidth: 420,
    padding: 24,
    borderRadius: 20,
    backgroundColor: '#17203a',
    borderWidth: 1,
    borderColor: '#4f7fff',
  },
  paymentTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  paymentSubtitle: {
    color: '#cbd5e1',
    marginBottom: 18,
  },
  progressBackground: {
    height: 12,
    backgroundColor: '#0f1b36',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f7fff',
  },
});
