import axios from "axios";

// Resultado de busca já no formato que a tela usa.
export interface BookSearchResult {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
}

const NO_COVER = "/sem-capa.svg";

// Busca primeiro no Google Books; se falhar (ex.: limite diário da API),
// usa a Open Library, que é aberta e não exige chave.
export const searchBooks = async (query: string): Promise<BookSearchResult[]> => {
  let results: BookSearchResult[];
  try {
    results = await searchGoogleBooks(query);
  } catch (error) {
    console.warn("Google Books indisponível, usando Open Library.", error);
    results = await searchOpenLibrary(query);
  }
  // Remove caracteres invisíveis que às vezes vêm nos títulos e mostra primeiro quem tem capa.
  return results
    .map((r) => ({ ...r, title: cleanText(r.title), author: cleanText(r.author) }))
    .sort((a, b) => Number(b.imageUrl !== NO_COVER) - Number(a.imageUrl !== NO_COVER));
};

const cleanText = (text: string) =>
  text.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\ue000-\uf8ff\ufffd]/g, "").trim();

async function searchGoogleBooks(query: string): Promise<BookSearchResult[]> {
  const { data } = await axios.get("https://www.googleapis.com/books/v1/volumes", {
    params: { q: query, maxResults: 20, printType: "books" },
  });
  return (data.items ?? []).map((item: any) => ({
    id: item.id,
    title: item.volumeInfo?.title || "Título desconhecido",
    author: item.volumeInfo?.authors?.[0] || "Autor desconhecido",
    imageUrl:
      item.volumeInfo?.imageLinks?.thumbnail?.replace("http://", "https://") ||
      NO_COVER,
  }));
}

async function searchOpenLibrary(query: string): Promise<BookSearchResult[]> {
  const { data } = await axios.get("https://openlibrary.org/search.json", {
    params: { q: query, limit: 20, fields: "key,title,author_name,cover_i" },
  });
  return (data.docs ?? []).map((doc: any) => ({
    id: doc.key,
    title: doc.title || "Título desconhecido",
    author: doc.author_name?.[0] || "Autor desconhecido",
    imageUrl: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : NO_COVER,
  }));
}
