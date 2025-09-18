import { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import axios from "axios";

interface Post {
  id?: number;
  title: string;
  image: string;
  date: string;
  status: boolean;
  content: string;
}

export default function ListPost() {
  const [show, setShow] = useState<boolean>(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [editing, setEditing] = useState<boolean>(false);
  const [post, setPost] = useState<Post>({
    title: "",
    image: "",
    date:
      new Date().getDate().toString() +
      "/" +
      (new Date().getMonth() + 1).toString() +
      "/" +
      new Date().getFullYear().toString(),
    status: false,
    content: "",
  });

  const [search, setSearch] = useState<string>("");
  const [filter, setFilter] = useState<string>("");

  const handleClose = () => setShow(false);

  const handleShow = () => {
    setEditing(false);
    setPost({
      title: "",
      image: "",
      date:
        new Date().getDate().toString() +
        "/" +
        (new Date().getMonth() + 1).toString() +
        "/" +
        new Date().getFullYear().toString(),
      status: false,
      content: "",
    });
    setShow(true);
  };

  const getAllPost = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/posts`);
      setPosts([...response.data]);
    } catch (error) {
      console.log("err", error);
    }
  };

  useEffect(() => {
    getAllPost();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setPost({ ...post, [name]: type === "checkbox" ? checked : value });
  };

  const handleSave = async () => {
    try {
      if (editing && post.id) {
        await axios.put(`http://localhost:8000/posts/${post.id}`, post);
      } else {
        await axios.post(`http://localhost:8000/posts`, post);
      }
      setShow(false);
      getAllPost();
    } catch (error) {
      console.log("err", error);
    }
  };

  const deletePost = async (id: number) => {
    let confirmDelete = confirm("Bạn có chắc chắn muốn xóa ko");
    if (confirmDelete) {
      await axios.delete(`http://localhost:8000/posts/${id}`);
      setPosts(posts.filter((item) => item.id !== id));
    }
  };

  const toggleStatus = async (item: Post) => {
    try {
      const updatedPost = { ...item, status: !item.status };
      await axios.put(`http://localhost:8000/posts/${item.id}`, updatedPost);
      setPosts(posts.map((p) => (p.id === item.id ? updatedPost : p)));
    } catch (error) {
      console.log("err", error);
    }
  };

  const editPost = (item: Post) => {
    setEditing(true);
    setPost(item);
    setShow(true);
  };

  const filteredPosts = posts.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === ""
        ? true
        : filter === "true"
        ? p.status === true
        : p.status === false;
    return matchSearch && matchFilter;
  });

  return (
    <div>
      <h1>Danh sách bài viết</h1>
      <input
        type="text"
        placeholder="Nhập từ khóa tìm kiếm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="">Lọc bài viết</option>
        <option value="true">Đã xuất bản</option>
        <option value="false">Chưa xuất bản</option>
      </select>
      <Button variant="primary" onClick={handleShow}>
        Thêm bài viết
      </Button>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editing ? "Cập nhật bài viết" : "Thêm mới bài viết"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tên bài viết</Form.Label>
              <Form.Control
                type="text"
                value={post.title}
                onChange={handleChange}
                name="title"
              />
              <Form.Label>Hình ảnh bài viết</Form.Label>
              <Form.Control
                type="text"
                value={post.image}
                onChange={handleChange}
                name="image"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung bài viết</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={post.content}
                onChange={handleChange}
                name="content"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Xuất bản"
                checked={post.status}
                onChange={handleChange}
                name="status"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Đóng
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editing ? "Cập nhật" : "Thêm mới"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>STT</th>
            <th>TIÊU ĐỀ</th>
            <th>HÌNH ẢNH</th>
            <th>NGÀY VIẾT</th>
            <th>TRẠNG THÁI</th>
            <th>NỘI DUNG</th>
            <th>CHỨC NĂNG</th>
          </tr>
        </thead>
        <tbody>
          {filteredPosts.map((item: Post, index: number) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>{item.title}</td>
              <td>{item.image}</td>
              <td>{item.date}</td>
              <td>{item.status ? "Đã xuất bản" : "Chưa xuất bản"}</td>
              <td>{item.content}</td>
              <td>
                <Button variant="warning" onClick={() => toggleStatus(item)}>
                  {item.status ? "Chặn" : "Bỏ chặn"}
                </Button>{" "}
                <Button variant="success" onClick={() => editPost(item)}>
                  Sửa
                </Button>{" "}
                <Button
                  variant="danger"
                  onClick={() => item.id && deletePost(item.id)}
                >
                  Xóa
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
