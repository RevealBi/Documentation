---
sidebar_label: メタデータ ストレージ プロバイダー
sidebar_custom_props:
  status: preview
---

# メタデータ ストレージ プロバイダー

デフォルトでは、Reveal SDK AI は生成したメタデータを JSON ファイルとしてディスクに保存します。`IMetadataStorageProvider` を使用すると、メタデータを別の場所に保存し、各ユーザーまたはテナントが使用できるメタデータを制御できます。ローカル ファイルが本番環境に適していない場合や、メタデータの可視性がリクエストするユーザーによって異なる場合は、カスタム プロバイダーを使用してください。

メタデータには、データベース スキーマ情報、キャッシュされたフィルター値、フィールドの統計情報が含まれます。Reveal はこれらを使用してデータを理解し、パフォーマンスを向上させます。

## インターフェイスを実装する {#implement-the-interface}

```csharp
using Reveal.Sdk;
using Reveal.Sdk.AI.Metadata;

public interface IMetadataStorageProvider
{
    Task<T?> GetByIdAsync<T>(string id, IRVUserContext userContext);
    Task CreateAsync<T>(string id, T metadata, IRVUserContext userContext);
    Task UpdateAsync<T>(string id, T metadata, IRVUserContext userContext);
    Task DeleteAsync(string id, IRVUserContext userContext);
    Task<IEnumerable<string>> ListAsync(IRVUserContext userContext, string searchPattern = "*");
}
```

| メソッド | 目的 |
|---|---|
| `GetByIdAsync` | 項目を返します。保存されていない場合は `null` を返します。 |
| `CreateAsync` | 新しい項目を保存します。項目がすでに存在する場合、実装は例外をスローしてもかまいません。 |
| `UpdateAsync` | 既存の項目を置き換えます。項目が存在しない場合、実装は例外をスローしてもかまいません。 |
| `DeleteAsync` | 論理 ID で項目を削除します。 |
| `ListAsync` | 大文字と小文字を区別しないワイルドカード パターンに一致する ID を一覧表示します。`*` はすべての ID を返します。 |

## メタデータのスコープとフィルター {#scope-and-filter-metadata}

すべての操作は `IRVUserContext` を受け取りますが、メタデータの生成とメタデータの取得では使い方が異なります。

Reveal がメタデータを生成するときは、システム メタデータ ユーザーとして実行されます。その ID はデフォルトで `reveal-ai-metadata-user` です。この段階では、生成された完全なメタデータを、テナント、データソース、共有部門など、アプリケーションに適したスコープに保存します。データベースがテナントに属し、そのメタデータをテナントのユーザー間で共有できる場合は、テナント単位のストアが一般的な方法です。

Reveal がリクエストのためにメタデータを取得するときは、コンテキストは実際のユーザーを表します。そのコンテキストとアプリケーションの承認ルールを組み合わせて、そのユーザーが参照を許可されているメタデータのみを返します。たとえば、プロバイダーはテナントのメタデータを取得し、アクセスできないテーブルをフィルターしてから返すことができます：

```csharp
public async Task<T?> GetByIdAsync<T>(string id, IRVUserContext userContext)
{
    var metadata = await _storage.GetAsync<T>(id);
    return await _permissions.CanReadAsync(userContext, id) ? metadata : default;
}
```

代わりにユーザーごとにメタデータを分離することもできますが、その場合は複数のユーザーで共有するメタデータを複製する必要があり、再生成のたびにすべてのコピーを更新する必要があります。どのストレージとフィルターの戦略を選択する場合でも、作成、更新、削除、一覧表示、読み取りの各操作に一貫して適用してください。

プロバイダーがユーザーごとにメタデータをフィルターする場合は、次のルールに従ってください：

- **各結果は、項目の ID（または `ListAsync` の検索パターン）とユーザー コンテキストのみに基づいて決定します。** Reveal は同じリクエスト内で結果を再利用する場合があります。ダッシュボードを生成または編集する間、リクエストするユーザーとして項目または一覧を一度読み取り、その結果をリクエストの残りの処理で使用することがあります。リクエストやユーザーをまたいで再利用されることはないため、権限の変更は次のリクエストから反映されます。サーバー インスタンスがメタデータを書き込むと、そのインスタンスですでに実行中のリクエストはメタデータを再度読み取ります。別のインスタンスからの書き込みや、アプリケーションがストレージに直接加えた変更は、次のリクエストから反映されます。
- **システム メタデータ ユーザーには、フィルターしていないメタデータを返します。** Reveal はそのユーザー（デフォルトでは `reveal-ai-metadata-user`）としてメタデータを書き込み、一部の書き込みでは読み取ったばかりの項目を保存し直します。たとえば、データソースのテーブルの概要が初めてリクエストされたときに、各テーブルのエイリアスと説明をそのデータソースのインデックスに追加します。プロバイダーがそのユーザーの読み取り内容をフィルターすると、フィルターされたコピーが全員向けに保存されてしまいます。このユーザーの ID は、実際のユーザーの ID と重複しないようにしてください。
- **データソースのインデックスも、テーブルの項目と同様にフィルターします。** インデックスには、データソースのすべてのテーブルが、そのエイリアスと説明とともに一覧表示されます。

`_storage` は、データベース、BLOB ストア、またはその他の永続化の仕組みを表します。完全な実装は、このページではなくアプリケーションのサンプルで示すのが適切です。

## プロバイダーを登録する {#register-the-provider}

カスタム プロバイダーは `AddRevealAI()` の後に登録します。これにより、すべてのメタデータ操作で、デフォルトの JSON ストレージ プロバイダーが置き換えられます。

```csharp title="Program.cs"
builder.Services.AddRevealAI()
    .UseMetadataCatalogFile("config/catalog.json")
    .UseMetadataStorageProvider<TenantMetadataStorageProvider>()
    .AddOpenAI();
```

カスタム メタデータ ストレージ プロバイダーはシングルトンです。実装がスレッド セーフであることを確認し、シングルトンとして安全な依存関係のみを挿入してください。
