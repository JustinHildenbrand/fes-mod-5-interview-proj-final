/**
 * Requests data from an API, and renders the information within a grid on the webpage.
 * Currently set up to fetch movie information from IMDB.  Additional APIs may be added
 * in the future.
 *
 * Remaining tasks:
 * Need to get text for placeholders inside movie-card and formatted color: white;
 *
 * Author: Justin Hildenbrand, as part of the curriculum for Front End Simplified (Simplified.org)
 * Date: 19 December 2026
 */

// search parameters concatenate to the end of site address with operators
// cap to max of 10 results

const USE_OMDB_API = true;

const api_OMDB = {
  value_query_stub() {
    return `https://www.omdbapi.com/?apikey=${this.key}&`;
  },
  posters_query_stub() {
    return `https://img.omdbapi.com/?apikey=${this.key}&`;
  },
  key: "2d02eafc", // Will need to store securely server-side
};

const sort_select = document.querySelector("#sortSelect");

let api_data_arr = [];

/**
 * Sorts and re-renders fetched API data when the sort select box value changes.
 */
sort_select.addEventListener("change", (event) => {
  console.log("filter = ");
  console.log(event.target.value);
  sortApiData(event.target.value);
  renderApiData();
});

/**
 * Function orchestrating the API request and display of fetched data.
 * Additional APIs may be added in the future.
 */
function main() {
  let search_value = "";
  let sort = "";
  if (USE_OMDB_API) {
    document
      .querySelector("#searchForm")
      .addEventListener("submit", async (event) => {
        event.preventDefault();
        search_value = `${api_OMDB.value_query_stub()}s=${document
          .querySelector("#searchInput")
          .value.replace(/\s/g, "+")}`;
        console.log(`Search string = ${search_value}`);
        api_data_arr = await (await getApiData(search_value)).Search;
        sort = document.querySelector("#sortSelect").value;
        sortApiData(sort);
        console.log("Movie data = ");
        console.log(api_data_arr);
        renderApiData();
      });
  }
}
main();

/**
 * Sends a request to an API, returns the json formatted response.
 *
 * @param {string} api_query - A fetch request for an API.
 * @returns {object} The json formatted response to a promise.
 */
async function getApiData(api_query) {
  const response = await fetch(api_query);
  const result = await response.json();
  console.log("result = ");
  console.log(result);
  return result;
}

/**
 * Generates the HTML for each movie-card for each object retrieved from the API.
 *
 * @param {object} movies - Object containing json formatted data from the API.
 * @returns {string} An HTML string to be injected into index.html.
 */
function displayMovies(movies) {
  const movieResults = movies
    .map((movie) => {
      const poster = movie.Poster !== "N/A" ? movie.Poster : "";

      return `
      <div class="movie-card">
        ${poster ? `<img class="movie-card__img" src="${poster}" alt="${movie.Title}">` : `<div class="movie-card__poster-placeholder"></div>`}
          <h2 class="movie-card__title">${movie.Title}</h2>
          <p class="movie-card__year">${movie.Year}</p>
        </div>
        `;
    })
    .join("");
  return movieResults;
}

/**
 * Returns a truncated array of the API results if the number of results exceeds max_items.
 *
 * @param {array} arr - An array of the objects fetched from the API.
 * @param {number} max_items - The maximum allowable number of objects for the truncated array.
 * @returns {array} A new truncated array.
 */
function truncateArray(arr, max_items) {
  let display_number = 0;
  arr.length >= max_items
    ? (display_number = max_items)
    : (display_number = arr.length);
  return arr.slice(0, display_number);
}

/**
 * Sorts the api_data_arr array of objects from the API.
 *
 * @param {string} sort - The selected sort method.
 */
function sortApiData(sort) {
  switch (sort) {
    case "a-z":
      api_data_arr.sort((a, b) => a.Title.localeCompare(b.Title));
      break;
    case "z-a":
      api_data_arr.sort((a, b) => b.Title.localeCompare(a.Title));
      break;
    case "newest":
      api_data_arr.sort(
        (a, b) =>
          new Date(b.Year.replace(/\D/g, "")) -
          new Date(a.Year.replace(/\D/g, "")),
      );
      break;
    case "oldest":
      api_data_arr.sort(
        (a, b) =>
          new Date(a.Year.replace(/\D/g, "")) -
          new Date(b.Year.replace(/\D/g, "")),
      );
      break;
  }
  console.log("api data = ");
  console.log(api_data_arr);
}

/**
 * Injects the div class "movie-card" HTML into the class "movies-grid" div.
 */
function renderApiData() {
  if (USE_OMDB_API) {
    document.querySelector(".movies-grid").innerHTML = displayMovies(
      truncateArray(api_data_arr, 10),
    );
  }
}
