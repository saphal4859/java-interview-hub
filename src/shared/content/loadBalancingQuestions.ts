import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-LB-30';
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
    question: 'What is **Load Balancing**, and why is it essential in microservices?',
    answerMarkdown: `### Supermarket Checkout Lanes Analogy

A **Load Balancer** sits in front of multiple identical service instances and **spreads incoming requests evenly** across healthy pods!
- ✅ Prevents any single pod from melting under traffic.
- ✅ Eliminates Single Points of Failure (if Pod 2 dies, traffic automatically shifts to Pods 1 & 3!).
- ✅ Enables seamless horizontal scaling (add Pod 4 anytime!).`,
    codeSnippet: `                  /--> [Order Pod 1] (🟢 UP)
Client -> [ LB ]-+---> [Order Pod 2] (🟢 UP)
                  \\--> [Order Pod 3] (🔴 DOWN -> skipped automatically!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **Layer 4 (L4)** and **Layer 7 (L7)** Load Balancing?',
    answerMarkdown: `### Packet-Level vs HTTP-Aware

| Feature | 🔵 L4 (Transport — TCP/UDP) | 🟢 L7 (Application — HTTP/gRPC) |
|---|---|---|
| **Sees?** | Only IP + Port (no headers/URLs!) | Full URL path, headers, cookies, HTTP method! |
| **Speed** | Ultra-fast, tiny CPU | Slightly heavier, way smarter! |
| **Examples** | AWS NLB, HAProxy TCP | AWS ALB, Nginx, Envoy, Spring Cloud GW |
| **Can route \`/api/orders\`?** | No | **Yes!** |
| **gRPC HTTP/2 safe?** | No (pins TCP conn!) | **Yes** (balances per RPC!) |`,
    codeSnippet: `L4 (AWS NLB)  -> ultra-fast TCP forwarding (no HTTP parsing)
L7 (AWS ALB)  -> smart routing by path, host, header, cookie, TLS termination!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the most common **Load Balancing algorithms** (and when to use each)?',
    answerMarkdown: `### Know All 5 for Interviews!

1. **Round Robin**: Sends requests in rotation (\`1 -> 2 -> 3 -> 1\`). Best when pods are equal and requests have similar cost!
2. **Weighted Round Robin**: Stronger pods get more share (e.g., \`8-CPU\` gets 2x traffic of \`4-CPU\`) — great for **canary** too!
3. **Least Connections**: Sends to the pod with **fewest active requests** — best when some requests take 10ms and others take 5s!
4. **IP Hash / Consistent Hashing**: Same user/key sticks to same pod — great for **caches & sharded state**!
5. **Random (with Power of 2 Choices)**: Pick 2 random pods, choose the one with lower load — shockingly good at huge scale!`,
    codeSnippet: `Uniform fast requests -> Round Robin
Mixed slow/fast calls -> Least Connections
Cache locality        -> Consistent Hashing`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Client-Side** vs **Server-Side** Load Balancing?',
    answerMarkdown: `### Where Does the Picker Live?

- **Client-Side** (Spring Cloud LoadBalancer, gRPC): Caller fetches healthy IPs from registry and picks one itself (**no extra LB hop**!).
- **Server-Side** (AWS ALB, Nginx, K8s Service): Caller hits **one fixed endpoint**; the LB picks a backend pod (**simpler client code, works for any language**!).`,
    codeSnippet: `// Spring Cloud replaced legacy Netflix Ribbon with Spring Cloud LoadBalancer!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Foundation'],
  }),
  q({
    questionId: 'MS-LB-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which load balancing algorithm sends each new request to the server currently handling the **fewest active requests**?',
    options: [
      { id: 'A', text: 'Round Robin' },
      { id: 'B', text: 'Least Connections' },
      { id: 'C', text: 'Random' },
      { id: 'D', text: 'Static IP' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Least Connections

Ideal when request durations vary widely (e.g., fast \`GET\` mixed with heavy export queries), preventing one pod from accumulating slow requests while others sit idle!`,
    codeSnippet: `// Pod A: 12 active | Pod B: 2 active  -->  routes next request to Pod B!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'MCQ'],
  }),
  q({
    questionId: 'MS-LB-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Sticky Sessions (Session Affinity)**, and why is it usually an **anti-pattern** in microservices?',
    answerMarkdown: `### Prefer Stateless Services Over Sticky Sessions!

Sticky sessions pin a user's requests to **one specific pod** (using a cookie) because the pod stores session data in local RAM.
- ❌ If that pod crashes -> user is **logged out**!
- ❌ Uneven load during spikes!

**Better fix:** Keep services **stateless** using **JWTs** or shared **Redis sessions** so ANY pod can handle ANY request!`,
    codeSnippet: `// Stateless + Redis/JWT -> any pod handles any user seamlessly!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Consistent Hashing**, and why is it better than simple `hash(key) % N`?',
    answerMarkdown: `### Minimal Key Remapping When Pods Scale!

With \`hash(key) % N\`, scaling from **3 → 4 pods** remaps **~75% of all keys** — causing a massive cache stampede!
With **Consistent Hashing (hash ring + virtual nodes)**, adding 1 pod remaps **only ~\`1/N\`** of keys (~25%)!`,
    codeSnippet: `hash(key) % 3 -> % 4 :  ~75% keys move! (cache miss storm!)
Consistent Hash Ring  :  ~25% keys move! (smooth scaling!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Connection Draining** (Deregistration Delay) in a Load Balancer?',
    answerMarkdown: `### Let In-Flight Requests Finish!

When removing Pod #2 from rotation during a deploy, the LB **stops sending new requests** to Pod #2 **but waits up to e.g. 30 seconds** for already-started requests to finish cleanly — zero dropped customer checkouts!`,
    codeSnippet: `// AWS ALB default deregistration_delay = 300s (often tune to 30-60s for faster deploys!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **Health Check** threshold (`healthyThreshold` / `unhealthyThreshold`) in load balancers?',
    answerMarkdown: `### Prevent Flapping!

Instead of removing a pod on 1 single timeout blip, LBs require e.g.:
- **2 consecutive failures** to mark **UNHEALTHY**.
- **2–3 consecutive successes** to mark **HEALTHY** again.

Prevents pods from rapidly bouncing in and out of rotation!`,
    codeSnippet: `interval: 10s | unhealthy_threshold: 2 | healthy_threshold: 2`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Global Server Load Balancing (GSLB)** / Geo-DNS routing?',
    answerMarkdown: `### Multi-Region Routing

Routes users in **India** to \`ap-south-1\` (Mumbai) and users in **Europe** to \`eu-central-1\` (Frankfurt) via DNS/Anycast (AWS Route 53, Cloudflare) — slashing global latency and surviving entire region outages!`,
    codeSnippet: `User (Mumbai) -> Route53 GeoDNS -> ap-south-1 ALB -> [Pods]
User (Berlin) -> Route53 GeoDNS -> eu-central-1 ALB -> [Pods]`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Spring Cloud LoadBalancer** replace legacy **Netflix Ribbon**?',
    answerMarkdown: `### Modern Non-Blocking Replacement

Netflix Ribbon is in maintenance mode and removed in Spring Cloud 2020+. **Spring Cloud LoadBalancer** is reactive, lightweight, supports RoundRobin & Random (plus custom strategies), and integrates directly with \`@LoadBalanced WebClient\` and \`RestClient\`!`,
    codeSnippet: `// Dependency: spring-cloud-starter-loadbalancer
@Bean
@LoadBalanced
RestClient.Builder restClientBuilder() {
    return RestClient.builder();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Power of Two Choices (P2C)** load balancing (used by Envoy / Linkerd / Nginx)?',
    answerMarkdown: `### Simple Math, Near-Perfect Balance!

Instead of scanning **all** 500 backend pods to find the least loaded:
1. Pick **2** pods uniformly at random.
2. Route to whichever of the 2 has **fewer active requests / lower latency**!

Near-optimal load distribution with **\`O(1)\`** overhead and zero coordination between LBs!`,
    codeSnippet: `// Pick 2 random pods -> compare active_requests -> send to the lighter one!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **X-Forwarded-For** and **X-Forwarded-Proto**, and why does every microservice behind a Load Balancer need them?',
    answerMarkdown: `### Preserving the Real Client IP & HTTPS Scheme

Because the LB terminates TLS and opens a new internal TCP connection, your app sees the **LB's internal IP** instead of the user's real IP!
Enable \`server.forward-headers-strategy=framework\` in Spring Boot so logs, rate limiters, and redirect URLs see the real client IP & \`https://\`!`,
    codeSnippet: `server:
  forward-headers-strategy: framework # reads X-Forwarded-For & X-Forwarded-Proto safely!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Active-Active** vs **Active-Passive** Load Balancing for High Availability?',
    answerMarkdown: `### Both Running vs Standby Backup

- **Active-Active**: **All** servers/regions serve live traffic simultaneously (maximum throughput, instant failover!).
- **Active-Passive**: Primary handles 100% traffic; Standby stays idle until Primary fails (cheaper, slight failover delay, risk of untested standby!).`,
    codeSnippet: `// Always periodically test failover if running Active-Passive!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Outlier Detection** (Passive Health Checking) in Envoy / Service Mesh?',
    answerMarkdown: `### Eject "Sick" Pods Instantly!

Even if a pod passes \`/health\`, if it suddenly returns **5 consecutive HTTP 500s**, Envoy **temporarily ejects** that single bad pod for 30 seconds — protecting users immediately!`,
    codeSnippet: `// Pod returns 5x consecutive 5xx -> ejected from LB pool for 30s -> auto-retried later!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Cross-Zone Load Balancing**, and what is the cost vs reliability trade-off?',
    answerMarkdown: `### Even Spread vs Transfer Cost

- **Cross-zone ON**: Every LB node distributes evenly across ALL AZs (best resilience if one AZ has fewer pods!).
- **Cross-zone OFF** / **Zone-local preferred**: Keeps traffic inside the same AZ (lower latency & zero cross-AZ transfer fees!).`,
    codeSnippet: `// Use Topology-Aware Routing when pods are evenly scaled across all AZs!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Load Balancing** interact with **WebSockets**?',
    answerMarkdown: `### Long-Lived Sticky Connections

Once upgraded to WebSocket, a client stays connected to the **same pod**. Use **Redis Pub/Sub / Kafka** behind the pods so a message sent to User B (connected to Pod 3) reaches them from Pod 1!`,
    codeSnippet: `User A -> Pod 1 -> publishes to Redis Pub/Sub -> Pod 3 -> User B`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Circuit Breaking + Load Balancing** when ALL backend pods are slow?',
    answerMarkdown: `### Fail Fast Instead of Shifting Pain

Load balancing spreads traffic across healthy pods — **not** across a totally down service! When 100% of pods are overloaded, a **Circuit Breaker** stops traffic and returns a fallback so the pods can recover!`,
    codeSnippet: `// LB solves 1 bad pod | Circuit Breaker + Rate Limit solves ALL pods overloaded!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Canary / Shadow Traffic** (Traffic Mirroring) at a Load Balancer?',
    answerMarkdown: `### Test v2 With Real Production Traffic Zero-Risk!

- **Canary**: Send **5% of real users** to v2 (they see v2's response).
- **Shadow / Mirror**: **Copy** 10% of live traffic to v2 **and discard v2's response** — users still get v1's guaranteed response while you verify v2's latency & errors!`,
    codeSnippet: `Live Request -> v1 (returns response to user)
             \\-> v2 (shadow copy — compare latency & errors silently!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing'],
  }),
  q({
    questionId: 'MS-LB-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'When scaling a distributed cache cluster from 3 nodes to 4 nodes, which strategy minimizes the number of keys that have to move?',
    options: [
      { id: 'A', text: 'hash(key) % N' },
      { id: 'B', text: 'Consistent Hashing' },
      { id: 'C', text: 'Round Robin' },
      { id: 'D', text: 'Random selection' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Consistent Hashing

Moves only ~\`1/N\` of keys when adding or removing a node, avoiding devastating cache miss storms!`,
    codeSnippet: `// Used internally by Redis Cluster, DynamoDB, Cassandra, and CDN caches!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'MCQ'],
  }),
  q({
    questionId: 'MS-LB-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You deployed 4 pods with Round Robin, and Pod #1 handles heavy 5s PDF exports while Pods #2–#4 handle 10ms JSON requests — Pod #1 gets crushed! Which algorithm fixes it?',
    answerMarkdown: `### Switch to \`Least Connections\`!

Round Robin ignores request duration and keeps piling more requests onto busy Pod #1. **Least Connections** immediately routes new calls to Pods #2–#4! (Even better: move PDF exports to an async queue/separate service!)`,
    codeSnippet: `// Mixed fast & slow workloads -> Least Connections (or separate worker pool)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your rate limiter blocks **ALL users simultaneously** after putting an AWS ALB in front of your app! Investigation shows every request looks like it came from `10.0.1.5`. Why?',
    answerMarkdown: `### Reading the LB's IP Instead of \`X-Forwarded-For\`!

Your app called \`request.getRemoteAddr()\`, which returns the **ALB's IP**! Enable \`server.forward-headers-strategy=framework\` so Spring resolves the real client IP (and only trust the header from your ALB subnet!).`,
    codeSnippet: `server:
  forward-headers-strategy: framework`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Users get randomly **logged out** whenever you deploy or scale down a pod behind the load balancer. Why?',
    answerMarkdown: `### In-Memory HttpSession + Sticky Sessions!

Sessions lived in that pod's local RAM! Move sessions to **Redis** (\`spring-session-data-redis\`) or switch to **stateless JWTs** so any pod can serve any user seamlessly!`,
    codeSnippet: `// Stateless JWT or Spring Session + Redis eliminates sticky-session fragility!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-024',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A microservice cluster runs 10 pods. One pod has a broken downstream credential and returns `500` on **100% of calls**, yet `/actuator/health` stays `UP` — so 10% of all user requests fail! Fix?',
    answerMarkdown: `### Enable Envoy Outlier Detection (Passive Health Check)!

Active \`/health\` missed the bad pod! **Outlier detection** automatically ejects any pod returning consecutive 5xx errors — stopping the 10% error rate in seconds!`,
    codeSnippet: `// Also add a startup smoke check / canary check before rolling out new pods!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An AWS ALB takes **5 minutes** to finish removing an old pod during every deploy, slowing CI/CD down dramatically. What setting fixes it?',
    answerMarkdown: `### Lower \`deregistration_delay\`!

AWS ALB defaults to **300 seconds** (5 minutes) for connection draining! Lower it to **30–60 seconds** (longer than your longest normal request timeout) for fast, zero-downtime deploys!`,
    codeSnippet: `// ALB target group: deregistration_delay.timeout_seconds = 30`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-026',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need to migrate a live traffic spike from 2 to 6 cache nodes without wiping out 80% of cached data at once. What technique do you use?',
    answerMarkdown: `### Consistent Hashing With Virtual Nodes!

Virtual nodes ensure keys are smoothly distributed with minimal churn — scaling 2 → 6 moves only the necessary share instead of invalidating the whole cache!`,
    codeSnippet: `// Each physical node gets 100-200 virtual positions on the hash ring for even balance!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An L4 load balancer refuses to route `/api/orders` to `OrderService` and `/api/users` to `UserService`. Why?',
    answerMarkdown: `### L4 Cannot Read HTTP Paths!

Layer 4 only sees TCP IP + Port. Switch to an **L7 Load Balancer / API Gateway** (ALB, Nginx, Envoy, Spring Cloud Gateway) to route by URL path, headers, or host!`,
    codeSnippet: `// Path/header routing requires Layer 7 (HTTP-aware) load balancing!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your app runs on both large (`m6i.2xlarge`) and small (`m6i.large`) instances temporarily, and the small instances keep hitting 100% CPU under Round Robin. Fix?',
    answerMarkdown: `### Weighted Round Robin!

Give the \`2xlarge\` instances **4x the weight** of \`large\` instances so every box runs at healthy ~60% CPU!`,
    codeSnippet: `m6i.2xlarge -> weight: 4 | m6i.large -> weight: 1`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want to verify a brand-new v2 recommendation engine against **real production traffic** before letting a single real customer see its output. How?',
    answerMarkdown: `### Traffic Mirroring (Shadow Traffic)!

Configure Envoy/Nginx/ALB to **mirror** 10% of live requests to v2 asynchronously — discarding v2's response while comparing v2's error rate, CPU, and latency against v1!`,
    codeSnippet: `// Zero customer risk: v1 serves the real response, v2 is benchmarked on real traffic!`,
    codeLang: 'text',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
  q({
    questionId: 'MS-LB-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Boot service uses HTTPS termination at the ALB, so internally it receives plain HTTP — and Spring Security redirects users to **`http://`** instead of **`https://`**! Fix?',
    answerMarkdown: `### Forward Headers Strategy!

Set \`server.forward-headers-strategy=framework\` so Spring respects \`X-Forwarded-Proto: https\` and generates proper \`https://\` redirect URLs!`,
    codeSnippet: `server:
  forward-headers-strategy: framework`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Load Balancing', 'Scenario'],
  }),
];
