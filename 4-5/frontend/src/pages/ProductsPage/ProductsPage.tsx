import { useState, useEffect } from 'react';
import './ProductsPage.scss';
import ProductList from '../../components/ProductList';
import ProductModal from '../../components/ProductModal';
import { api, type Product, type CreateProductDto } from '../../api';
import Footer from '../../components/Footer';

type ModalMode = 'create' | 'edit';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async (): Promise<void> => {
    try {
      setLoading(true);
      const data = await api.getProducts();
      console.log(data);
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = (): void => {
    setModalMode('create');
    setEditingProduct(null);
    setModalOpen(true);
  };

  const closeModal = (): void => {
    setModalOpen(false);
    setEditingProduct(null);
  };

  const handleSubmitModal = (productData: Product | CreateProductDto): void => {
    const submitAsync = async () => {
      try {
        if (modalMode === 'create') {
          const newProduct = await api.createProduct(
            productData as CreateProductDto,
          );
          setProducts((prev) => [...prev, newProduct]);
        } else {
          const { id, ...data } = productData as Product;
          const updated = await api.updateProduct(id, data);
          setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
        }
        closeModal();
      } catch (err) {
        console.error(err);
      }
    };

    submitAsync();
  };

  return (
    <div className='page'>
      <header className='header'>
        <div className='brand'>Clothes Store</div>
        <div className='header__inner'>
          <div className='header__right'>Control Center</div>
        </div>
      </header>
      <main className='main'>
        <div className='container'>
          <button className='btn btn--primary btn--add' onClick={openCreate}>
            + Add Product
          </button>
          <div className='toolbar'>
            <h1 className='title'>All Products</h1>
          </div>
          {loading ? (
            <div className='empty'>Loading...</div>
          ) : (
            <ProductList products={products} />
          )}
        </div>
      </main>
      <Footer />
      <ProductModal
        open={modalOpen}
        mode={modalMode}
        initialProduct={editingProduct}
        onClose={closeModal}
        onSubmit={handleSubmitModal}
      />
    </div>
  );
}
