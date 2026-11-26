import { articlesApi, mapArticle, type ArticlePayload } from '@/lib/api/articles-api';
import { platformArticlesApi } from '@/lib/api/platform-articles-api';

export { mapArticle, type ArticlePayload };

export const articleService = {
  ...articlesApi,
  ...platformArticlesApi,
};
