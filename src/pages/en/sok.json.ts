import { buildSearchData } from "../../utils/searchData";

export const GET = () => new Response(JSON.stringify(buildSearchData("en")));
