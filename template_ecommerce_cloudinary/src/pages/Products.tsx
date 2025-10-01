import { useMemo, useState, useEffect } from "react";
import {
  Button,
  Form,
  Image,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from '../store';
import { fetchProducts, addProduct, editProduct, deleteProduct } from '../store/slice/productSlice';
import { fetchCategories } from '../store/slice/categorySlice';
import type { Product } from '../utils/types';
import CloudinaryUpload from '../components/CloudinaryUpload';

export default function Products() {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector((state: RootState) => state.product);
  const { categories } = useSelector((state: RootState) => state.category);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive" | "">("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }, [dispatch]);
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const filtered = useMemo(() => {
    return products
      .filter((r) =>
        search
          ? (r.name + r.code).toLowerCase().includes(search.toLowerCase())
          : true
      )
      .filter((r) => (statusFilter ? r.status === statusFilter : true));
  }, [products, search, statusFilter]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const columns: ColumnsType<Product> = [
    { title: "Mã", dataIndex: "code", key: "code", width: 120 },
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Danh mục", dataIndex: "category", key: "category", width: 160 },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      width: 140,
      render: (v: number) => v.toLocaleString() + " đ",
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (src: string) => (src ? <Image src={src} width={56} /> : "-"),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (s: string) => (s === "active" ? "Hoạt động" : "Ngừng"),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button size="small" type="primary" onClick={() => onEdit(record)}>
            Sửa
          </Button>
          <Button size="small" danger onClick={() => onDelete(record.id)}>
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  function onAdd() {
    setEditing(null);
    setUploadedImageUrl("");
    setOpen(true);
  }

  function onEdit(row: Product) {
    setEditing(row);
    setUploadedImageUrl(row.image || "");
    setOpen(true);
  }

  function onDelete(id: string) {
    dispatch(deleteProduct(id))
      .unwrap()
      .then(() => {
        message.success('Xóa sản phẩm thành công!');
        const newTotalAfterDelete = products.length - 1;
        const maxPage = Math.ceil(newTotalAfterDelete / pageSize);
        if (page > maxPage && maxPage > 0) {
          setPage(maxPage);
        }
      })
      .catch((error) => {
        message.error('Xóa sản phẩm thất bại: ' + error.message);
      });
  }

  interface ProductFormValues {
    code: string;
    name: string;
    category: string;
    price: number | string;
    status: "active" | "inactive";
  }

  function onSubmit(values: ProductFormValues) {
    const productData = {
      code: values.code,
      name: values.name,
      category: values.category,
      price: Number(values.price) || 0,
      image: uploadedImageUrl,
      status: values.status,
    };

    if (editing) {
      dispatch(editProduct({ ...productData, id: editing.id }))
        .unwrap()
        .then(() => {
          message.success('Cập nhật sản phẩm thành công!');
          setOpen(false);
          setUploadedImageUrl("");
        })
        .catch((error) => {
          message.error('Cập nhật sản phẩm thất bại: ' + error.message);
        });
    } else {
      dispatch(addProduct(productData))
        .unwrap()
        .then(() => {
          message.success('Thêm sản phẩm thành công!');
          setOpen(false);
          setUploadedImageUrl("");
        })
        .catch((error) => {
          message.error('Thêm sản phẩm thất bại: ' + error.message);
        });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold">Quản lý sản phẩm</div>
        <Button type="primary" onClick={onAdd}>
          Thêm mới
        </Button>
      </div>

      <div className="flex justify-end gap-3">
        <Select
          placeholder="Trạng thái"
          className="min-w-40"
          allowClear
          value={statusFilter || undefined}
          onChange={(v) => setStatusFilter((v as "active" | "inactive") || "")}
          options={[
            { value: "all", label: "Tất cả" },
            { value: "active", label: "Hoạt động" },
            { value: "inactive", label: "Ngừng hoạt động" },
          ]}
        />
        <Input
          style={{ width: "300px" }}
          placeholder="Tìm kiếm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table
        columns={columns}
        dataSource={paged}
        pagination={false}
        rowKey="id"
        loading={loading}
      />

      <div className="flex justify-end">
        <Pagination
          current={page}
          pageSize={pageSize}
          total={filtered.length}
          onChange={setPage}
        />
      </div>

      <Modal
        title={editing ? "Sửa sản phẩm" : "Thêm mới sản phẩm"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          layout="vertical"
          onFinish={onSubmit}
          initialValues={editing ?? { status: "active" }}
        >
          <Form.Item
            name="code"
            label="Mã"
            rules={[{ required: true, message: "Nhập mã" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, message: "Nhập tên" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="category"
            label="Danh mục"
            rules={[{ required: true, message: "Chọn danh mục" }]}
          >
            <Select
              options={categories.map(cat => ({
                value: cat.id,
                label: cat.name
              }))}
              placeholder="Chọn danh mục"
            />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá"
            rules={[{ required: true, message: "Nhập giá" }]}
          >
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item label="Ảnh sản phẩm">
            <CloudinaryUpload
              value={uploadedImageUrl}
              onChange={setUploadedImageUrl}
            />
          </Form.Item>
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: "active", label: "Hoạt động" },
                { value: "inactive", label: "Ngừng" },
              ]}
            />
          </Form.Item>
          <Form.Item noStyle>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setOpen(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
