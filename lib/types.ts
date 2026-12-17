export type Genre = {
  id: number;
  name: string;
};

export type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
};

export type MoviesResponse = {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
};

export type GenresResponse = {
  genres: Genre[];
};

export type CastMember = {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
};

export type MovieTranslation = {
  iso_639_1: string;
  data: { overview: string | null };
};

export type MovieDetails = {
  id: number;
  title: string;
  overview: string | null;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  runtime: number | null;
  genres: Genre[];
  credits: { cast: CastMember[] };
  similar: MoviesResponse;
  translations: { translations: MovieTranslation[] };
};
