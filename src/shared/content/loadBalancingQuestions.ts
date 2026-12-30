import type { Question } from '../types.js';

const TS = '2026-12-30T13:10:00.000Z';
const BATCH = 'MS-LB-30-V3';
const CONCEPT = 'microservices.architecture-and-communication.load-balancing';

function q(
  partial: Omit<
    Question,
    | 'conceptId'
    | 'trackId'
    | 'groupName'
    | 'sourceBatch'
    | 'status'
    | 'createdAt'
    | 'updatedAt'
    | 'options'
    | 'correctAnswers'
    | 'designStages'
    | 'followUps'
    | 'rubric'
    | 'tags'
    | 'codeSnippet'
    | 'codeLang'
    | 'hint'
    | 'mentalModel'
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    hint?: string;
    mentalModel?: string;
    followUps?: Question['followUps'];
    rubric?: string[];
    tags?: string[];
    options?: Question['options'];
    correctAnswers?: string[];
  },
): Question {
  return {
    conceptId: CONCEPT,
    trackId: 'microservices',
    groupName: 'Architecture and communication',
    codeSnippet: '',
    codeLang: 'text',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Load Balancing'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const LOAD_BALANCING_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-LB-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Spreads incoming traffic across healthy copies of a service.',
    mentalModel:
      'A load balancer distributes incoming requests across multiple healthy instances of a service so no single pod is overloaded, unhealthy pods are skipped, and horizontal scaling works seamlessly.',
    question: 'What is **Load Balancing**, and why is it essential in microservices?',
    answerMarkdown: `When you run multiple copies of a service for scale and reliability, a **load balancer** sits in front and distributes incoming requests across the healthy instances.

It prevents any single pod from overloading, automatically stops sending traffic to crashed pods, and lets you add or remove instances smoothly without changing client code.

\`\`\`text
                  /--> [Order Pod 1] (UP)
Client -> [ LB ]-+---> [Order Pod 2] (UP)
                  \\--> [Order Pod 3] (DOWN - skipped)
\`\`\``,
    codeSnippet: `// Horizontal scaling: add Pod 4 and the LB shares traffic automatically`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'L4 sees only IP and port; L7 understands HTTP paths, headers, and cookies.',
    mentalModel:
      'L4 load balancers route at the TCP/UDP packet level for very high speed. L7 load balancers parse HTTP/gRPC, enabling path/header routing, TLS termination, and per-RPC balancing.',
    question: 'What is the difference between **Layer 4 (L4)** and **Layer 7 (L7)** Load Balancing?',
    answerMarkdown: `| Feature | Layer 4 (TCP / UDP) | Layer 7 (HTTP / gRPC) |
|---|---|---|
| **Inspects** | IP and port only | URL path, headers, cookies, HTTP method |
| **Speed** | Very fast, minimal overhead | Slightly more CPU, much smarter |
| **Path routing (\`/api/orders\`)?** | No | Yes |
| **Balances gRPC per RPC?** | No (pins TCP connection) | Yes |
| **Examples** | AWS NLB | AWS ALB, Nginx, Envoy, Spring Cloud GW |`,
    codeSnippet: `L4 (NLB) -> ultra-fast TCP | L7 (ALB / Envoy) -> HTTP-aware routing & TLS`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Round Robin, Weighted Round Robin, Least Connections, Consistent Hashing, Random P2C.',
    mentalModel:
      'Pick the algorithm to match workload: Round Robin for uniform requests, Weighted for unequal server sizes or canaries, Least Connections for mixed slow/fast requests, and Consistent Hashing for cache locality.',
    question: 'What are the most common **Load Balancing algorithms** (and when to use each)?',
    answerMarkdown: `The five algorithms worth knowing:
- **Round Robin:** Cycles through servers in order. Best when pods are equal and requests take similar time.
- **Weighted Round Robin:** Sends proportionally more traffic to larger machines or canary percentages.
- **Least Connections:** Sends each request to the pod with the fewest active connections. Best when request durations vary widely.
- **Consistent Hashing / IP Hash:** Maps the same key or user to the same pod, useful for cache locality.
- **Power of Two Choices (P2C):** Picks two random pods and sends to the less busy one—fast and surprisingly even at large scale.`,
    codeSnippet: `Uniform fast calls  -> Round Robin
Mixed slow/fast     -> Least Connections
Cache locality      -> Consistent Hashing`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Where does instance selection happen—in the caller app or in a shared LB?',
    mentalModel:
      'Client-side load balancing picks the target instance inside the calling service using registry data (no extra hop). Server-side load balancing delegates selection to a dedicated LB/proxy behind one stable address.',
    question: 'What is **Client-Side** vs **Server-Side** Load Balancing?',
    answerMarkdown: `In **client-side load balancing** (like Spring Cloud LoadBalancer or gRPC), the caller fetches healthy instance IPs from discovery and chooses which one to call—saving an extra network hop, but requiring client library support in each language.

In **server-side load balancing** (like AWS ALB, Nginx, or Kubernetes Services), the caller sends requests to one fixed address and the platform picks the backend instance transparently.`,
    codeSnippet: `// Spring Cloud uses Spring Cloud LoadBalancer (replacing legacy Ribbon)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Tracks how many requests each pod is actively processing right now.',
    mentalModel:
      'Least Connections directs new requests to the instance with the fewest active requests, avoiding pile-ups when request durations vary.',
    question: 'Which load balancing algorithm sends each new request to the server currently handling the **fewest active requests**?',
    options: [
      { id: 'A', text: 'Round Robin' },
      { id: 'B', text: 'Least Connections' },
      { id: 'C', text: 'Random' },
      { id: 'D', text: 'Static IP' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Least Connections.**

When some requests take 10 ms and others take several seconds, Least Connections steers new traffic away from busy pods toward lighter ones.`,
    codeSnippet: `// Pod A: 12 active | Pod B: 2 active -> routes to Pod B`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'MCQ'],
  }),
  q({
    questionId: 'MS-LB-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Pinning a user to one pod breaks cleanly when that pod restarts.',
    mentalModel:
      'Sticky sessions tie a user to one pod because state lives in local RAM, causing logouts on restarts and uneven load. Keep services stateless with JWTs or Redis-backed sessions instead.',
    question: 'What is **Sticky Sessions (Session Affinity)**, and why is it usually an **anti-pattern** in microservices?',
    answerMarkdown: `**Sticky sessions** use a cookie or IP rule to keep sending the same user to the exact same server pod—usually because session data is stored in that pod's local memory.

In cloud deployments, this creates two problems: if that pod crashes or scales down, the user loses their session; and heavy users create uneven load across pods. Prefer **stateless services** using JWTs or a shared **Redis** session store so any pod can serve any request.`,
    codeSnippet: `// Prefer stateless JWT or Spring Session + Redis over sticky sessions`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Compare how many keys move when scaling from 3 nodes to 4.',
    mentalModel:
      'Simple modulo hashing (hash % N) remaps most keys when node count changes, causing cache storms. Consistent hashing places nodes on a ring so only roughly 1/N of keys move when scaling.',
    question: 'What is **Consistent Hashing**, and why is it better than simple `hash(key) % N`?',
    answerMarkdown: `With \`hash(key) % N\`, adding a single node (changing \`3\` to \`4\`) changes the modulo result for roughly **75% of keys**—triggering a huge cache miss storm.

**Consistent hashing** maps both nodes and keys onto a circular ring (typically with virtual nodes for balance). Adding or removing one node remaps only about **\`1/N\`** of keys (~25% going from 3 to 4), keeping caches warm during scaling.`,
    codeSnippet: `// hash(key) % 3 -> % 4 : ~75% keys move
// Consistent hash ring  : ~25% keys move`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stop new traffic first, then give active requests time to finish.',
    mentalModel:
      'Connection draining stops sending new requests to a terminating instance while giving already-running requests a grace period to finish cleanly.',
    question: 'What is **Connection Draining** (Deregistration Delay) in a Load Balancer?',
    answerMarkdown: `When an instance is marked for removal during a deploy or scale-down, **connection draining** tells the load balancer to send **no new requests** to it while allowing already-active requests a window (for example, 30 seconds) to finish normally. This prevents mid-flight checkouts from failing.`,
    codeSnippet: `// AWS ALB default deregistration_delay = 300s (often tuned to 30-60s)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Require multiple consecutive checks before flipping health status.',
    mentalModel:
      'Healthy and unhealthy thresholds prevent flapping by requiring several consecutive failures to remove a pod and several consecutive successes to restore it.',
    question: 'What is the **Health Check** threshold (`healthyThreshold` / `unhealthyThreshold`) in load balancers?',
    answerMarkdown: `If a load balancer removed a pod on a single slow health probe, brief network blips would make pods bounce rapidly in and out of service (flapping). Requiring e.g. **2–3 consecutive failures** to mark a pod unhealthy and **2–3 consecutive successes** to return it to traffic keeps rotation stable.`,
    codeSnippet: `interval: 10s | unhealthy_threshold: 2 | healthy_threshold: 2`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Route users to the closest healthy geographic region.',
    mentalModel:
      'Global Server Load Balancing (GSLB) uses GeoDNS or Anycast to send users to the nearest healthy region, lowering global latency and surviving full regional outages.',
    question: 'What is **Global Server Load Balancing (GSLB)** / Geo-DNS routing?',
    answerMarkdown: `GSLB spreads users across multiple cloud regions—routing users in India to Mumbai (\`ap-south-1\`) and users in Europe to Frankfurt (\`eu-central-1\`) via services like AWS Route 53 or Cloudflare. That cuts cross-continental latency and automatically redirects traffic if an entire region fails.`,
    codeSnippet: `Mumbai user -> Route 53 GeoDNS -> ap-south-1 ALB
Berlin user -> Route 53 GeoDNS -> eu-central-1 ALB`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Lightweight reactive replacement for Netflix Ribbon.',
    mentalModel:
      'Spring Cloud LoadBalancer replaces retired Netflix Ribbon with a lighter, reactive client-side load balancer supporting Round Robin, Random, and custom strategies.',
    question: 'How does **Spring Cloud LoadBalancer** replace legacy **Netflix Ribbon**?',
    answerMarkdown: `Netflix Ribbon is in maintenance mode and was removed from modern Spring Cloud releases. **Spring Cloud LoadBalancer** replaces it with a lighter, non-blocking implementation that integrates directly with \`@LoadBalanced RestClient\` and \`WebClient\`.`,
    codeSnippet: `@Bean
@LoadBalanced
RestClient.Builder restClientBuilder() {
    return RestClient.builder();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Match the algorithm to server capacity differences, request duration differences, or stickiness.',
    mentalModel:
      'Use Weighted Round Robin when servers have unequal hardware capacity, Least Connections when request durations vary widely, and IP Hash when you want a client to consistently hit the same node.',
    question: 'When should you choose **Weighted Round Robin** vs **Least Connections** vs **IP Hash**?',
    answerMarkdown: `Each algorithm fixes a specific weakness of plain Round Robin:
- **Weighted Round Robin:** Assign higher weights to bigger instances (e.g., 4-core vs 16-core) so capacity matches traffic.
- **Least Connections:** Route to the pod with the fewest active requests—best when some requests take 10 ms and others take 5 seconds.
- **IP Hash:** Hash the client IP so the same user consistently lands on the same pod (useful for cache locality, though avoid relying on it for auth session state).`,
    codeSnippet: `// Unequal hardware  -> Weighted Round Robin
// Variable latency  -> Least Connections
// Client affinity   -> IP Hash`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'They preserve the real client IP and original HTTPS scheme behind a proxy.',
    mentalModel:
      'Load balancers overwrite the socket source IP and terminate TLS. Enabling server.forward-headers-strategy=framework lets Spring read X-Forwarded-For and X-Forwarded-Proto accurately.',
    question: 'What is **X-Forwarded-For** and **X-Forwarded-Proto**, and why does every microservice behind a Load Balancer need them?',
    answerMarkdown: `Because the load balancer terminates TLS and opens a fresh internal HTTP connection, your app otherwise sees the LB's internal IP and \`http://\` scheme. \`X-Forwarded-For\` carries the original client IP, and \`X-Forwarded-Proto\` carries \`https\`. Enable \`server.forward-headers-strategy=framework\` so redirects, rate limiters, and audit logs use the real values (and trust these headers only from your LB network).`,
    codeSnippet: `server:
  forward-headers-strategy: framework`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Both serving traffic at once vs one standby waiting for failure.',
    mentalModel:
      'Active-Active splits live traffic across all nodes/regions for maximum capacity and fast failover. Active-Passive keeps a standby idle until primary fails, saving cost at the expense of failover delay.',
    question: 'What is **Active-Active** vs **Active-Passive** Load Balancing for High Availability?',
    answerMarkdown: `- **Active-Active:** All nodes or regions handle live requests simultaneously—giving higher capacity and instant failover if one drops.
- **Active-Passive:** Only the primary takes traffic while the standby waits idle. It is simpler for strict single-writer databases, though failover takes longer and the standby should be tested regularly.`,
    codeSnippet: `// Test failover periodically if running Active-Passive`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Temporarily eject a pod that returns consecutive 5xx errors even if /health is green.',
    mentalModel:
      'Outlier detection is passive health checking that temporarily removes a single pod from rotation after consecutive 5xx errors, even when its active /health check still returns UP.',
    question: 'What is **Outlier Detection** (Passive Health Checking) in Envoy / Service Mesh?',
    answerMarkdown: `Sometimes a pod passes \`/health\` while failing real traffic—for example, due to a bad credential or corrupt cache. **Outlier detection** watches live responses and temporarily ejects any pod returning consecutive \`5xx\` errors (say, 5 in a row) for 30 seconds before cautiously probing it again.`,
    codeSnippet: `// 5 consecutive 5xx from Pod #4 -> eject for 30s -> re-test later`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Even spreading improves resilience; staying local reduces latency and transfer cost.',
    mentalModel:
      'Cross-zone balancing distributes traffic evenly across all AZs for resilience when one zone has fewer pods. Zone-local routing lowers latency and avoids cross-AZ cloud transfer fees.',
    question: 'What is **Cross-Zone Load Balancing**, and what is the cost vs reliability trade-off?',
    answerMarkdown: `With **cross-zone load balancing on**, every LB node sends traffic evenly to pods in all Availability Zones—protecting against uneven pod counts or zone stress. With **zone-local routing**, traffic stays inside the same AZ to minimize latency and avoid cloud cross-AZ data transfer fees.`,
    codeSnippet: `// Use same-zone preference when each AZ has balanced healthy capacity`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Connect pods with Redis Pub/Sub or Kafka so messages reach any connected user.',
    mentalModel:
      'WebSocket clients remain connected to one pod, so use a shared pub/sub backbone like Redis or Kafka to deliver messages between users connected to different pods.',
    question: 'How does **Load Balancing** interact with **WebSockets**?',
    answerMarkdown: `After the HTTP upgrade, a WebSocket stays pinned to one pod for the duration of the connection. If User A is connected to Pod 1 and messages User B on Pod 3, Pod 1 publishes the message to **Redis Pub/Sub** (or Kafka), and Pod 3 delivers it to User B.`,
    codeSnippet: `User A -> Pod 1 -> Redis Pub/Sub -> Pod 3 -> User B`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Load balancing helps when one pod is bad; circuit breakers help when all pods are overloaded.',
    mentalModel:
      'Load balancing routes around an individual unhealthy instance, while a circuit breaker stops traffic completely when the entire downstream service is failing or overloaded.',
    question: 'What is **Circuit Breaking + Load Balancing** when ALL backend pods are slow?',
    answerMarkdown: `A load balancer works well when one pod fails and the remaining pods are healthy. When **every** pod is slow or returning errors, shifting requests between them just spreads the pain. A **Circuit Breaker** stops calling the service temporarily and returns a fallback so the entire cluster can recover.`,
    codeSnippet: `// 1 bad pod -> Load Balancer | Entire service sick -> Circuit Breaker`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Canary serves real users; Shadow discards v2’s response.',
    mentalModel:
      'Canary sends a small slice of live users to v2. Traffic mirroring (shadow traffic) copies requests to v2 while returning only v1’s response—testing real production load with zero user risk.',
    question: 'What is **Canary / Shadow Traffic** (Traffic Mirroring) at a Load Balancer?',
    answerMarkdown: `- **Canary:** Routes a small percentage (e.g., 5%) of real users to \`v2\`; those users see \`v2\`'s response.
- **Shadow (mirroring):** Copies live requests to \`v2\` asynchronously and **discards \`v2\`'s response**. Users always receive proven \`v1\` while you safely compare \`v2\`'s latency, CPU, and errors against real traffic.`,
    codeSnippet: `Request -> v1 (sent back to user)
        \\-> v2 (shadow copy — compare metrics, discard response)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Only about 1/N of keys need to relocate when nodes change.',
    mentalModel:
      'Consistent hashing minimizes key movement when scaling cache nodes, preventing cache-miss storms.',
    question: 'When scaling a distributed cache cluster from 3 nodes to 4 nodes, which strategy minimizes the number of keys that have to move?',
    options: [
      { id: 'A', text: 'hash(key) % N' },
      { id: 'B', text: 'Consistent Hashing' },
      { id: 'C', text: 'Round Robin' },
      { id: 'D', text: 'Random selection' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Consistent Hashing.**

It remaps only roughly \`1/N\` of keys when a node joins or leaves, unlike modulo hashing which reshuffles most of the cache.`,
    codeSnippet: `// Used in Redis Cluster, DynamoDB, Cassandra, and CDNs`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'MCQ'],
  }),
  q({
    questionId: 'MS-LB-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Use an algorithm that notices active in-flight work.',
    mentalModel:
      'Switch from Round Robin to Least Connections so new requests flow to idle pods while Pod 1 finishes its heavy exports—and ideally isolate PDF exports into an async worker pool.',
    question: 'Scenario: You deployed 4 pods with Round Robin, and Pod #1 handles heavy 5s PDF exports while Pods #2–#4 handle 10ms JSON requests — Pod #1 gets crushed! Which algorithm fixes it?',
    answerMarkdown: `Round Robin ignores how long each request takes, so it keeps sending new calls to Pod #1 even while it is bogged down. Switch to **Least Connections** (or P2C) so traffic naturally avoids busy pods. Long term, move slow PDF exports into a separate async worker service.`,
    codeSnippet: `// Mixed fast & slow calls -> Least Connections (+ isolate heavy batch jobs)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Read the real client IP from X-Forwarded-For instead of the LB socket IP.',
    mentalModel:
      'The rate limiter read request.getRemoteAddr(), which returned the ALB’s internal IP for every user. Enable server.forward-headers-strategy=framework so Spring resolves X-Forwarded-For safely.',
    question: 'Scenario: Your rate limiter blocks **ALL users simultaneously** after putting an AWS ALB in front of your app! Investigation shows every request looks like it came from `10.0.1.5`. Why?',
    answerMarkdown: `\`10.0.1.5\` is the load balancer's private IP. Calling \`request.getRemoteAddr()\` grouped every user into a single rate-limit bucket. Enable \`server.forward-headers-strategy=framework\` so Spring reads the real client IP from \`X-Forwarded-For\` (trusted only from your ALB subnet).`,
    codeSnippet: `server:
  forward-headers-strategy: framework`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Sessions were stored in one pod’s RAM instead of shared state.',
    mentalModel:
      'Move sessions out of local JVM memory into Redis (Spring Session) or switch to stateless JWTs so users stay logged in across restarts and deploys.',
    question: 'Scenario: Users get randomly **logged out** whenever you deploy or scale down a pod behind the load balancer. Why?',
    answerMarkdown: `Sessions are stored in local pod memory, so whenever that pod terminates, those users lose their session. Switch to **stateless JWTs** or store sessions centrally in **Redis** (\`spring-session-data-redis\`) so any pod can serve any user.`,
    codeSnippet: `// Shared Redis sessions or stateless JWTs eliminate sticky-session logouts`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Passive outlier detection catches pods that pass /health but fail real traffic.',
    mentalModel:
      'Enable outlier detection in Envoy/service mesh to eject pods returning consecutive 5xx responses, and tighten readiness checks or canary validation so broken pods do not stay in rotation.',
    question: 'Scenario: A microservice cluster runs 10 pods. One pod has a broken downstream credential and returns `500` on **100% of calls**, yet `/actuator/health` stays `UP` — so 10% of all user requests fail! Fix?',
    answerMarkdown: `Active \`/health\` checks missed the failure because the pod itself stayed running. Enable **outlier detection** (passive health checking) in Envoy or your service mesh so any pod producing consecutive \`5xx\` errors is automatically ejected from the pool within seconds.`,
    codeSnippet: `// Outlier detection catches "alive but broken" pods immediately`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Lower the target group deregistration delay from its 300s default.',
    mentalModel:
      'AWS ALB defaults to a 300-second deregistration delay. Lower it to 30–60 seconds (comfortably above your max request timeout) to speed up deploys safely.',
    question: 'Scenario: An AWS ALB takes **5 minutes** to finish removing an old pod during every deploy, slowing CI/CD down dramatically. What setting fixes it?',
    answerMarkdown: `AWS target groups default \`deregistration_delay.timeout_seconds\` to **300 seconds**. Lower it to **30–60 seconds** (slightly longer than your longest normal request) so deploys finish rapidly without dropping active traffic.`,
    codeSnippet: `// Target group setting: deregistration_delay.timeout_seconds = 30`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Delay readiness until caches/pools are warmed, and ramp traffic gradually with slow-start.',
    mentalModel:
      'Protect cold Java pods by keeping the readiness probe failing until DB pools and caches are initialized, plus enabling load balancer slow-start to ramp traffic gradually while the JVM warms up.',
    question: 'Scenario: A newly started Spring Boot pod gets hammered by full production traffic immediately—causing **slow p99 latency and timeouts for the first 30 seconds** (cold JVM / JIT / empty caches). Fix?',
    answerMarkdown: `A freshly started JVM has uncompiled hot paths (JIT), cold DB/HTTP pools, and empty caches. Receiving 100% of its share immediately stalls requests.

**Fixes:**
1. **Warm-up before readiness:** Run a quick warm-up hook (initialize connection pools, preload tiny caches, execute a dummy read) before flipping \`/actuator/health/readiness\` to \`UP\`.
2. **Slow-start mode:** Enable load balancer slow-start (e.g., AWS ALB target-group slow start or Nginx/Envoy warm-up) so traffic ramps from 0% to 100% over 30–60 seconds.`,
    codeSnippet: `// 1. Initialize pools & caches -> flip readiness UP
// 2. Enable LB slow-start (e.g., 30-60s traffic ramp)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Path-based routing requires reading HTTP URLs at Layer 7.',
    mentalModel:
      'L4 load balancers see only IP and port, not HTTP paths. Switch to an L7 load balancer or API Gateway (ALB, Nginx, Envoy, Spring Cloud Gateway).',
    question: 'Scenario: An L4 load balancer refuses to route `/api/orders` to `OrderService` and `/api/users` to `UserService`. Why?',
    answerMarkdown: `Layer 4 only sees TCP IP addresses and port numbers—it cannot parse URL paths or HTTP headers. Use an **L7 load balancer or API Gateway** (such as AWS ALB, Nginx, Envoy, or Spring Cloud Gateway) for path-based routing.`,
    codeSnippet: `// Path or header routing requires Layer 7 (HTTP-aware)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Give bigger instances proportionally higher traffic weight.',
    mentalModel:
      'Use Weighted Round Robin so larger instances receive proportionally more requests (for example, 4:1 for 2xlarge vs large).',
    question: 'Scenario: Your app runs on both large (`m6i.2xlarge`) and small (`m6i.large`) instances temporarily, and the small instances keep hitting 100% CPU under Round Robin. Fix?',
    answerMarkdown: `Standard Round Robin treats unequal machines identically. Switch to **Weighted Round Robin** (giving \`2xlarge\` a weight of \`4\` and \`large\` a weight of \`1\`) or Least Connections so every instance stays comfortably utilized.`,
    codeSnippet: `m6i.2xlarge -> weight 4 | m6i.large -> weight 1`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Mirror live traffic to v2 while discarding v2’s responses.',
    mentalModel:
      'Use traffic mirroring (shadow traffic) to replay real production requests against v2 asynchronously without affecting what users receive from v1.',
    question: 'Scenario: You want to verify a brand-new v2 recommendation engine against **real production traffic** before letting a single real customer see its output. How?',
    answerMarkdown: `Enable **traffic mirroring (shadow traffic)** on your proxy or service mesh. Copy a slice of live requests to \`v2\` asynchronously and discard \`v2\`'s responses while customers continue receiving \`v1\`'s proven output. Compare \`v2\`'s latency, CPU, and error metrics before switching any real users over.`,
    codeSnippet: `// Shadow testing validates real load with zero customer impact`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Spring needs to honor X-Forwarded-Proto from the ALB.',
    mentalModel:
      'Enable server.forward-headers-strategy=framework so Spring reads X-Forwarded-Proto: https and builds HTTPS redirect URLs correctly.',
    question: 'Scenario: A Spring Boot service uses HTTPS termination at the ALB, so internally it receives plain HTTP — and Spring Security redirects users to **`http://`** instead of **`https://`**! Fix?',
    answerMarkdown: `Because the ALB terminates TLS, the backend sees plain HTTP and builds \`http://\` redirect URLs. Set \`server.forward-headers-strategy=framework\` so Spring respects the \`X-Forwarded-Proto: https\` header.`,
    codeSnippet: `server:
  forward-headers-strategy: framework`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
];
