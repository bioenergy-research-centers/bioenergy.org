/**
 * @swagger
 * components:
 *   schemas:
 *     Dataset:
 *       type: object
 *       description: Full dataset record using the dataset's versioned BRC schema, plus uid, schema_version, created_at, and updated_at metadata. See /api/schema for schema details.
 *     DatasetListItem:
 *       type: object
 *       description: Stable summary shape for dataset list views.
 *       properties:
 *         uid:
 *           type: string
 *         brc:
 *           type: string
 *           nullable: true
 *         title:
 *           type: string
 *           nullable: true
 *         creator:
 *           type: array
 *           items:
 *             type: object
 *         organizational_creators:
 *           type: array
 *           description: Organizational creators in source order.
 *           items:
 *             type: object
 *         description:
 *           type: string
 *           nullable: true
 *         analysisType:
 *           type: string
 *           nullable: true
 *         repository:
 *           type: string
 *           nullable: true
 *         date:
 *           type: string
 *           nullable: true
 *         identifier:
 *           type: string
 *           nullable: true
 *         highlights:
 *           $ref: '#/components/schemas/SearchHighlights'
 *       example:
 *         uid: GLBRC_GSE218642
 *         brc: GLBRC
 *         title: Example dataset title
 *         creator: []
 *         description: Example dataset description
 *         analysisType: Transcriptomics
 *         repository: NCBI GEO
 *         date: 2025-01-01
 *         identifier: GSE218642
 *     SearchHighlights:
 *       type: object
 *       description: >-
 *         Present on list items only when highlight=true and a text query is given. Matched words are
 *         wrapped in <mark>…</mark>. Only fields that matched are present. Every indexed field is covered,
 *         so each result explains its match.
 *       properties:
 *         title:
 *           type: string
 *           description: The full title with matched words marked.
 *         snippet:
 *           type: string
 *           description: Up to two passages around the matches, with … where text was cut.
 *         snippetField:
 *           type: string
 *           enum: [description, abstract]
 *           description: Field the snippet comes from. The abstract is used only when the description has no match.
 *         creators:
 *           type: array
 *           items:
 *             type: string
 *           description: Names of creators that matched the query.
 *         contributors:
 *           type: array
 *           items:
 *             type: string
 *           description: Names of contributors that matched the query.
 *         matchedIn:
 *           type: object
 *           description: >-
 *             Matches in the other indexed fields, as field name to a list of distinct matching values with
 *             matched words marked. Keys appear only when they matched: datasetName, identifier, keywords,
 *             species, strains, topic, theme, journal_name, brc, repository, analysisType.
 *           additionalProperties:
 *             type: array
 *             items:
 *               type: string
 *       example:
 *         title: <mark>Lignin</mark> degradation in switchgrass
 *         snippet: … enzymatic breakdown of <mark>lignin</mark> polymers …
 *         snippetField: description
 *         creators: [Alex Creator]
 *         matchedIn:
 *           keywords: [<mark>lignin</mark> modification]
 *     DatasetSearchResponse:
 *       type: object
 *       properties:
 *         totalResults:
 *           type: integer
 *           description: Total number of datasets matching the query
 *         totalPages:
 *           type: integer
 *           description: Total number of result pages
 *         query:
 *           type: object
 *           properties:
 *             page:
 *               type: integer
 *               description: Current page number
 *             rows:
 *               type: integer
 *               description: Number of rows returned per page
 *         items:
 *           type: array
 *           items:
 *             oneOf:
 *               - $ref: '#/components/schemas/Dataset'
 *               - $ref: '#/components/schemas/DatasetListItem'
 *     DatasetFacetsResponse:
 *       type: object
 *       description: Facet counts for a filtered dataset result set
 *       properties:
 *         year:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               value:
 *                 type: string
 *               count:
 *                 type: integer
 *         brc:
 *           type: array
 *           items:
 *             type: object
 *         repository:
 *           type: array
 *           items:
 *             type: object
 *         species:
 *           type: array
 *           items:
 *             type: object
 *         analysisType:
 *           type: array
 *           items:
 *             type: object
 *         personName:
 *           type: array
 *           items:
 *             type: object
 *         topic:
 *           type: array
 *           items:
 *             type: object
 *         theme:
 *           type: array
 *           items:
 *             type: object
 *
 * tags:
 *   name: Datasets
 *   description: The datasets managing API
 *
 * /api/datasets/:
 *   get:
 *     summary: Returns a paginated list of datasets matching optional filters.
 *     tags: [Datasets]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Full-text search query
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number to return
 *       - in: query
 *         name: rows
 *         schema:
 *           type: integer
 *           default: 50
 *           maximum: 500
 *         description: Number of rows per page
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           maximum: 500
 *         description: Legacy alias for rows
 *       - in: query
 *         name: highlight
 *         schema:
 *           type: boolean
 *         description: Add a highlights object to each list item marking what matched the text query (q). Applies only with shape=list-item and a non-empty q.
 *       - in: query
 *         name: shape
 *         required: true
 *         schema:
 *           type: string
 *           enum: [detail, list-item]
 *         description: Response shape for dataset records. Use list-item for a stable summary across schema versions. Use detail for full record.
 *       - in: query
 *         name: filters[title]
 *         schema:
 *           type: string
 *         description: Filter by dataset title
 *       - in: query
 *         name: filters[brc]
 *         schema:
 *           oneOf:
 *             - type: string
 *               enum:
 *                 - JBEI
 *                 - GLBRC
 *                 - CABBI
 *                 - CBI
 *             - type: array
 *               items:
 *                 type: string
 *                 enum:
 *                   - JBEI
 *                   - GLBRC
 *                   - CABBI
 *                   - CBI
 *         description: Filter by Bioenergy Research Center
 *       - in: query
 *         name: filters[topic]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by topic category
 *       - in: query
 *         name: filters[year]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by dataset year
 *       - in: query
 *         name: from_date
 *         schema:
 *           type: string
 *           format: date
 *           example: 2025-01-01
 *         description: Include datasets with publication date on or after this date
 *       - in: query
 *         name: until_date
 *         schema:
 *           type: string
 *           format: date
 *           example: 2025-12-31
 *         description: Include datasets with publication date on or before this date
 *       - in: query
 *         name: filters[personName]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by creator or contributor name
 *       - in: query
 *         name: filters[repository]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by repository
 *       - in: query
 *         name: filters[species]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by species
 *       - in: query
 *         name: filters[analysisType]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by analysis type
 *       - in: query
 *         name: filters[theme]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by theme
 *     responses:
 *       200:
 *         description: Paginated dataset search results
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DatasetSearchResponse'
 *       500:
 *         description: Some server error
 *
 *   post:
 *     summary: Search datasets or run a sequence search.
 *     tags: [Datasets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shape
 *             properties:
 *               query:
 *                 type: string
 *                 description: Text query for local dataset search or sequence search context
 *               sequence:
 *                 type: string
 *                 description: Optional biological sequence. When provided and non-empty, a federated sequence search is run instead of local dataset search.
 *               page:
 *                 type: integer
 *                 default: 1
 *                 description: Page number to return for local dataset search
 *               rows:
 *                 type: integer
 *                 default: 50
 *                 maximum: 500
 *                 description: Number of rows per page for local dataset search
 *               limit:
 *                 type: integer
 *                 maximum: 500
 *                 description: Legacy alias for rows
 *               highlight:
 *                 type: boolean
 *                 description: Add a highlights object to each list item marking what matched the query. Applies only with shape=list-item and a non-empty query.
 *               shape:
 *                 type: string
 *                 enum: [detail, list-item]
 *                 description: Response shape for local dataset records. Use list-item for a stable summary across schema versions.
 *               from_date:
 *                 type: string
 *                 format: date
 *                 description: Include datasets with publication date on or after this date
 *               until_date:
 *                 type: string
 *                 format: date
 *                 description: Include datasets with publication date on or before this date
 *               filters:
 *                 type: object
 *                 description: Optional local dataset search filters
 *                 properties:
 *                   title:
 *                     type: string
 *                   brc:
 *                     oneOf:
 *                       - type: string
 *                         enum:
 *                           - JBEI
 *                           - GLBRC
 *                           - CABBI
 *                           - CBI
 *                       - type: array
 *                         items:
 *                           type: string
 *                           enum:
 *                             - JBEI
 *                             - GLBRC
 *                             - CABBI
 *                             - CBI
 *                   topic:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *                   year:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *                   personName:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *                   repository:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *                   species:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *                   analysisType:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *                   theme:
 *                     oneOf:
 *                       - type: string
 *                       - type: array
 *                         items:
 *                           type: string
 *           examples:
 *             localDatasetSearch:
 *               summary: Local dataset search
 *               value:
 *                 query: ethanol
 *                 page: 2
 *                 rows: 3
 *                 filters:
 *                   brc: GLBRC
 *             sequenceSearch:
 *               summary: Sequence search
 *               value:
 *                 query: cellulase
 *                 sequence: ATCGATCG
 *     responses:
 *       200:
 *         description: Search results
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/DatasetSearchResponse'
 *                 - type: object
 *                   description: Federated sequence search results
 *       500:
 *         description: Search failed
 *
 * /api/datasets/facets:
 *   get:
 *     summary: Returns facet counts for datasets matching optional filters.
 *     tags: [Datasets]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Full-text search query
 *       - in: query
 *         name: filters[title]
 *         schema:
 *           type: string
 *         description: Filter by dataset title
 *       - in: query
 *         name: filters[brc]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by Bioenergy Research Center
 *       - in: query
 *         name: filters[topic]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by topic category
 *       - in: query
 *         name: filters[year]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by dataset year
 *       - in: query
 *         name: filters[personName]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by creator or contributor name
 *       - in: query
 *         name: filters[repository]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by repository
 *       - in: query
 *         name: filters[species]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by species
 *       - in: query
 *         name: filters[analysisType]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by analysis type
 *       - in: query
 *         name: filters[theme]
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by theme
 *       - in: query
 *         name: from_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Include datasets with publication date on or after this date
 *       - in: query
 *         name: until_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Include datasets with publication date on or before this date
 *     responses:
 *       200:
 *         description: Facet counts for the filtered dataset set
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DatasetFacetsResponse'
 *       500:
 *         description: Some server error
 *
 * /api/datasets/lookup/{uid}:
 *   get:
 *     summary: Lookup related datasets using a source dataset uid
 *     tags: [Datasets]
 *     parameters:
 *       - in: path
 *         name: uid
 *         required: true
 *         schema:
 *           type: string
 *         description: Dataset uid used to find related records by identifier and/or dataset URL
 *         example: GLBRC_GSE218642
 *     responses:
 *       200:
 *         description: Matching datasets and count
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 uid:
 *                   type: string
 *                   description: Source dataset uid used for the lookup
 *                 identifier:
 *                   type: string
 *                   nullable: true
 *                   description: Identifier extracted from the source dataset
 *                 dataset_url:
 *                   type: string
 *                   nullable: true
 *                   description: Dataset URL extracted from the source dataset
 *                 count:
 *                   type: integer
 *                   description: Number of matching datasets
 *                 datasets:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       uid:
 *                         type: string
 *                       brc:
 *                         type: string
 *                         nullable: true
 *                       identifier:
 *                         type: string
 *                         nullable: true
 *                       dataset_url:
 *                         type: string
 *                         nullable: true
 *                       is_source:
 *                         type: boolean
 *                         description: Indicates whether this record is the source dataset used for the lookup
 *                 shared_related_item_datasets:
 *                   type: array
 *                   description: Unique datasets that share an exact related item URL with the source dataset. Items use the list-item response shape.
 *                   items:
 *                     $ref: '#/components/schemas/DatasetListItem'
 *               example:
 *                 uid: GLBRC_GSE218642
 *                 identifier: GSE218642
 *                 dataset_url: null
 *                 count: 2
 *                 datasets:
 *                   - uid: CABBI_GSE218642
 *                     brc: CABBI
 *                     identifier: GSE218642
 *                     dataset_url: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE218642
 *                   - uid: GLBRC_GSE218642
 *                     brc: GLBRC
 *                     identifier: GSE218642
 *                     dataset_url: null
 *                 shared_related_item_datasets:
 *                   - uid: GLBRC_PRJNA830439
 *                     title: Related dataset title
 *                     description: Related dataset description
 *                     analysisType: Transcriptomics
 *       400:
 *         description: Dataset uid is missing or the source dataset has no identifier, dataset URL, or related item identifier
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Dataset not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *               example:
 *                 message: Dataset not found.
 *       500:
 *         description: Some server error
 * /api/datasets/{id}:
 *  get:
 *    summary: Get the dataset by id
 *    tags: [Datasets]
 *    parameters:
 *      - in: path
 *        name: id
 *        schema:
 *          type: string
 *        required: true
 *        description: The dataset id
 *      - in: query
 *        name: shape
 *        required: true
 *        schema:
 *          type: string
 *          enum: [detail, list-item]
 *        description: Response shape for the dataset record.
 *    responses:
 *      200:
 *        description: The dataset by id
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/Dataset'
 * /api/datasets/metrics:
 *  get:
 *    summary: Get dataset metrics
 *    responses:
 *      200:
 *        description: Object with dataset count metrics
 *        content:
 *          application/json:
 *            schema:
 *              type: object
 *              properties:
 *                totalDatasets:
 *                  type: integer
 *                  description: Count of total imported datasets.
 *                totalPrimaryCreators:
 *                  type: integer
 *                  description: Count of total unique email addresses for dataset creators noted as primary contact.
 *                totalTaxIds:
 *                  type: integer
 *                  description: Count of total unique NCBI Taxonomy ID values for dataset species field.
 *                repositoryCounts:
 *                  type: integer
 *                  description: Count of total unique repositories for datasets.
 */


const datasets = require("../controllers/dataset.controller.js");
const router = require("express").Router();
const {search} = require("../controllers/search.controller.js");

// Retrieve all Datasets
router.get("/", datasets.findAll);

// Retrieve facet counts for matching datasets
router.get("/facets", datasets.getFacets);

// Retrieve aggregated metrics on Datasets
router.get("/metrics", datasets.getMetrics);

// Lookup datasets by uid using the source dataset's identifier and/or dataset_url
router.get("/lookup/:uid", datasets.lookupByUid);

// POST /api/datasets -> search
router.post("/", search);

// Must be last - catches all /:id patterns
router.get("/:id", datasets.findOne);

module.exports = router;
