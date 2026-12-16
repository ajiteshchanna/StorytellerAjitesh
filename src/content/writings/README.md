# Long-form writing

Put one `.mdx` file per article or story here, then register it in
`src/content/articles.ts` or `src/content/stories.ts`:

```ts
{
  kind: "story",
  slug: "my-slug",
  title: "My title",
  published: true,
  body: () => import("./writings/my-slug.mdx"),
}
```

Poems are stored as stanzas in `src/content/poetry.ts`.
