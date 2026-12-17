const db = require("../../app/models");

describe("Dataset model", () => {
  const Dataset = db.datasets;

  describe("toClientJSON", () => {
    it("merges schema_version, uid, timestamps, and empty enrichment into the json object", async () => {
      const instance = Dataset.build({
        uid: "abc-123",
        schema_version: "0.1.15",
        json: {
          title: "Test Dataset",
          brc: "GLBRC",
        },
      });

      instance.createdAt = new Date("2025-01-01");
      instance.updatedAt = new Date("2025-06-01");

      const result = await instance.toClientJSON();

      expect(result).toMatchObject({
        title: "Test Dataset",
        brc: "GLBRC",
        schema_version: "0.1.15",
        uid: "abc-123",
      });
      expect(result.created_at).toEqual(new Date("2025-01-01"));
      expect(result.updated_at).toEqual(new Date("2025-06-01"));
      expect(result.bioregistry_enriched_ids).toEqual([]);
    });
  });

  it("adds ordered organizational creators to the list item and keeps contributors on the detail record", async () => {
    const organizational_creators = [{ organizationName: "Lab B" }, { organizationName: "Lab A" }];
    const contributors = [{ name: "Alex Lee", contributorType: "Editor" }];
    const dataset = Dataset.build({ json: { organizational_creators, contributors } });
    const item = dataset.toClientListItemJSON();
    expect(item).toMatchObject({ creator: [], organizational_creators });
    expect(item).not.toHaveProperty("contributors");
    expect(await dataset.toClientJSON()).toMatchObject({ organizational_creators, contributors });
  });

  describe("json field sanitization", () => {
    it("sanitizes string values through the model setter", () => {
      const instance = Dataset.build({
        uid: "sanitize-1",
        json: {
          title: "<script>alert(1)</script>Hello",
          desc: "H<sub>2</sub>O is <b>water</b>",
          creator: [{ name: "<img onerror=alert(1)>Dr. Smith" }],
          count: 42,
        },
      });

      expect(instance.json.title).toBe("Hello");
      expect(instance.json.desc).toBe("H<sub>2</sub>O is <b>water</b>");
      expect(instance.json.creator[0].name).toBe("Dr. Smith");
      expect(instance.json.count).toBe(42);
    });
  });
});
