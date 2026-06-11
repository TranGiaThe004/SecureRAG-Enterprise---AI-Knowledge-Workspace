using Qdrant.Client;
using Qdrant.Client.Grpc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SecureRAG.Infrastructure.VectorDB
{
    public class QdrantDbService
    {
        private readonly QdrantClient _qdrantClient;
        private readonly string _collectionName = "enterprise_docs";

        public QdrantDbService(QdrantClient qdrantClient) { _qdrantClient = qdrantClient; }

        public async Task UpsertChunksAsync(
            Guid docId,
            string docTitle,
            List<string> chunks,
            List<float[]> embeddings,
            List<string> allowedUserIds,
            List<string> allowedRoleIds)
        {
            bool collectionExists = await _qdrantClient.CollectionExistsAsync(_collectionName);
            if (!collectionExists)
            {
                await _qdrantClient.CreateCollectionAsync(
                    collectionName: _collectionName,
                    vectorsConfig: new VectorParams { Size = 1536, Distance = Distance.Cosine }
                );
            }

            var points = new List<PointStruct>();

            for (int i = 0; i < chunks.Count; i++)
            {
                points.Add(new PointStruct
                {
                    Id = (PointId)Guid.NewGuid(),
                    Vectors = embeddings[i],
                    Payload =
                    {
                        ["documentId"] = docId.ToString(),
                        ["documentTitle"] = docTitle,
                        ["content"] = chunks[i],
                        ["allowedUsers"] = allowedUserIds.ToArray(),
                        ["allowedRoles"] = allowedRoleIds.ToArray()
                    }
                });
            }

            await _qdrantClient.UpsertAsync(_collectionName, points);
        }

        public async Task<(List<string> Contexts, List<string> Sources)> SecureSearchAsync(
            float[] questionVector,
            string currentUserId,
            List<string> currentUserRoles)
        {
            try
            {
                bool collectionExists = await _qdrantClient.CollectionExistsAsync(_collectionName);
                if (!collectionExists) return (new List<string>(), new List<string>());

                var shouldConditions = new List<Condition>();
                shouldConditions.Add(new Condition { Field = new FieldCondition { Key = "allowedUsers", Match = new Match { Keyword = currentUserId } } });

                foreach (var role in currentUserRoles)
                {
                    shouldConditions.Add(new Condition { Field = new FieldCondition { Key = "allowedRoles", Match = new Match { Keyword = role } } });
                }

                var filter = new Filter { Should = { shouldConditions } };

                var searchResults = await _qdrantClient.SearchAsync(
                    collectionName: _collectionName,
                    vector: questionVector,
                    filter: filter,
                    limit: 5
                );

                var contexts = new List<string>();
                var sources = new HashSet<string>();

                foreach (var result in searchResults)
                {
                    if (result.Payload.TryGetValue("content", out var contentValue))
                        contexts.Add(contentValue.StringValue);

                    if (result.Payload.TryGetValue("documentTitle", out var titleValue))
                        sources.Add(titleValue.StringValue);
                }

                return (contexts, sources.ToList());
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[CẢNH BÁO QDRANT]: {ex.Message}");
                return (new List<string>(), new List<string>());
            }
        }

        /// <summary>
        /// Xóa toàn bộ Vector của một tài liệu cụ thể
        /// </summary>
        public async Task DeleteVectorsByDocIdAsync(Guid docId)
        {
            try
            {
                bool collectionExists = await _qdrantClient.CollectionExistsAsync(_collectionName);
                if (!collectionExists) return;

                var filter = new Filter
                {
                    Must = {
                        new Condition {
                            Field = new FieldCondition {
                                Key = "documentId",
                                Match = new Match { Keyword = docId.ToString() }
                            }
                        }
                    }
                };
                await _qdrantClient.DeleteAsync(_collectionName, filter);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[CẢNH BÁO QDRANT XÓA]: {ex.Message}");
            }
        }
    }
}