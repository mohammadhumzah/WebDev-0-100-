import axios from "axios";

const res = await axios.get("/api/v1/books", {
  params: {
    page: 1,
    limit: 2,
  },
});

const books = res.data.data;
const pagination = res.data.pagination;