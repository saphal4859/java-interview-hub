import { ACTUATOR_QUESTIONS } from './content/actuatorQuestions.js';
import { API_GATEWAY_QUESTIONS } from './content/apiGatewayQuestions.js';
import { API_VERSIONING_QUESTIONS } from './content/apiVersioningQuestions.js';
import { APPLICATION_CONTEXT_VS_BEAN_FACTORY_QUESTIONS } from './content/applicationContextBeanFactoryQuestions.js';
import { ARRAYLIST_LINKEDLIST_QUESTIONS } from './content/arrayListLinkedListQuestions.js';
import { ATOMIC_CLASSES_QUESTIONS } from './content/atomicClassesQuestions.js';
import { AUTHENTICATION_VS_AUTHORIZATION_QUESTIONS } from './content/authVsAuthzQuestions.js';
import { AUTO_CONFIGURATION_INTERNALS_QUESTIONS } from './content/autoConfigurationInternalsQuestions.js';
import { AUTOWIRED_QUESTIONS } from './content/autowiredQuestions.js';
import { BEAN_LIFECYCLE_QUESTIONS } from './content/beanLifecycleQuestions.js';
import { BEAN_SCOPES_QUESTIONS } from './content/beanScopesQuestions.js';
import { BLOCKING_QUEUE_ARRAY_QUESTIONS } from './content/blockingQueueArrayQuestions.js';
import { CASCADE_TYPES_QUESTIONS } from './content/cascadeTypesQuestions.js';
import { CHECKED_UNCHECKED_QUESTIONS } from './content/checkedUncheckedQuestions.js';
import { CIRCULAR_DEPENDENCIES_QUESTIONS } from './content/circularDependenciesQuestions.js';
import { CIRCUIT_BREAKER_QUESTIONS } from './content/circuitBreakerQuestions.js';
import { CLASSLOADER_QUESTIONS } from './content/classLoaderQuestions.js';
import { COLLECTIONS_FRAMEWORK_PART1 } from './content/collectionsFrameworkPart1.js';
import { COLLECTIONS_FRAMEWORK_PART2 } from './content/collectionsFrameworkPart2.js';
import { COMPARABLE_COMPARATOR_QUESTIONS } from './content/comparableComparatorQuestions.js';
import { COMPLETABLE_FUTURE_ERRORS_QUESTIONS } from './content/completableFutureErrorsQuestions.js';
import { COMPLETABLE_FUTURE_PIPELINES_QUESTIONS } from './content/completableFuturePipelinesQuestions.js';
import { CONCURRENT_HASHMAP_OPS_QUESTIONS } from './content/concurrentHashMapOpsQuestions.js';
import { CONCURRENT_HASHMAP_QUESTIONS } from './content/concurrentHashMapQuestions.js';
import { CONCURRENT_LINKED_QUEUE_QUESTIONS } from './content/concurrentLinkedQueueQuestions.js';
import { CONDITIONAL_ANNOTATIONS_QUESTIONS } from './content/conditionalAnnotationsQuestions.js';
import { CONFIGURATION_BEAN_QUESTIONS } from './content/configurationBeanQuestions.js';
import { CONFIGURATION_PROPERTIES_QUESTIONS } from './content/configurationPropertiesQuestions.js';
import { CONSTRUCTOR_INJECTION_QUESTIONS } from './content/constructorInjectionQuestions.js';
import { CORS_AND_CSRF_QUESTIONS } from './content/corsAndCsrfQuestions.js';
import { COPY_ON_WRITE_COLLECTIONS_QUESTIONS } from './content/copyOnWriteCollectionsQuestions.js';
import { COUNT_DOWN_LATCH_QUESTIONS } from './content/countDownLatchQuestions.js';
import { CQRS_QUESTIONS } from './content/cqrsQuestions.js';
import { CUSTOM_EXCEPTION_HANDLING_QUESTIONS } from './content/customExceptionHandlingQuestions.js';
import { CYCLIC_BARRIER_QUESTIONS } from './content/cyclicBarrierQuestions.js';
import { DATE_TIME_API_QUESTIONS } from './content/dateTimeApiQuestions.js';
import { DEADLOCK_QUESTIONS } from './content/deadlockQuestions.js';
import { DEFAULT_STATIC_INTERFACE_QUESTIONS } from './content/defaultStaticInterfaceQuestions.js';
import { DIRTY_CHECKING_QUESTIONS } from './content/dirtyCheckingQuestions.js';
import { ENTITY_LIFECYCLE_QUESTIONS } from './content/entityLifecycleQuestions.js';
import { ENTITY_RELATIONSHIPS_QUESTIONS } from './content/entityRelationshipsQuestions.js';
import { EQUALS_HASHCODE_QUESTIONS } from './content/equalsHashCodeQuestions.js';
import { EVENT_DRIVEN_ARCH_QUESTIONS } from './content/eventDrivenArchQuestions.js';
import { EVENTUAL_CONSISTENCY_QUESTIONS } from './content/eventualConsistencyQuestions.js';
import { EXECUTOR_SERVICE_QUESTIONS } from './content/executorServiceQuestions.js';
import { FAIL_FAST_FAIL_SAFE_QUESTIONS } from './content/failFastFailSafeQuestions.js';
import { FETCH_JOINS_QUESTIONS } from './content/fetchJoinsQuestions.js';
import { FILTER_REDUCE_COLLECT_QUESTIONS } from './content/filterReduceCollectQuestions.js';
import { FILTERS_INTERCEPTORS_AOP_QUESTIONS } from './content/filtersInterceptorsAopQuestions.js';
import { FUNCTIONAL_INTERFACE_QUESTIONS } from './content/functionalInterfaceQuestions.js';
import { FUTURE_LIMITATIONS_QUESTIONS } from './content/futureLimitationsQuestions.js';
import { G1_GC_QUESTIONS } from './content/g1GcQuestions.js';
import { GARBAGE_COLLECTION_QUESTIONS } from './content/garbageCollectionQuestions.js';
import { HASHMAP_COLLISION_QUESTIONS } from './content/hashMapCollisionQuestions.js';
import { HASHMAP_INTERNAL_QUESTIONS } from './content/hashMapInternalQuestions.js';
import { HASHSET_INTERNAL_QUESTIONS } from './content/hashSetInternalQuestions.js';
import { HEAP_VS_STACK_QUESTIONS } from './content/heapVsStackQuestions.js';
import { EXCEPTION_QUESTIONS } from './content/exceptionQuestions.js';
import { IMMUTABLE_QUESTIONS } from './content/immutableQuestions.js';
import { INTER_SERVICE_COMM_QUESTIONS } from './content/interServiceCommQuestions.js';
import { IOC_DEPENDENCY_INJECTION_QUESTIONS } from './content/iocDependencyInjectionQuestions.js';
import { JMM_HAPPENS_BEFORE_QUESTIONS } from './content/jmmHappensBeforeQuestions.js';
import { JPA_CACHING_QUESTIONS } from './content/jpaCachingQuestions.js';
import { JPA_LOCKING_QUESTIONS } from './content/jpaLockingQuestions.js';
import { JWT_AUTHENTICATION_QUESTIONS } from './content/jwtAuthenticationQuestions.js';
import { JVM_ARCHITECTURE_QUESTIONS } from './content/jvmArchitectureQuestions.js';
import { LAMBDA_QUESTIONS } from './content/lambdaQuestions.js';
import { LAZY_VS_EAGER_QUESTIONS } from './content/lazyVsEagerQuestions.js';
import { LIVELOCK_STARVATION_QUESTIONS } from './content/livelockStarvationQuestions.js';
import { LOAD_BALANCING_QUESTIONS } from './content/loadBalancingQuestions.js';
import { LOCK_INTERFACE_QUESTIONS } from './content/lockInterfaceQuestions.js';
import { LONG_ADDER_QUESTIONS } from './content/longAdderQuestions.js';
import { MAP_FLATMAP_QUESTIONS } from './content/mapFlatMapQuestions.js';
import { METHOD_REFERENCE_QUESTIONS } from './content/methodReferenceQuestions.js';
import { MONITOR_INTERNALS_QUESTIONS } from './content/monitorInternalsQuestions.js';
import { MONOLITHIC_VS_MICROSERVICES_QUESTIONS } from './content/monolithicVsMicroservicesQuestions.js';
import { N_PLUS_ONE_PROBLEM_QUESTIONS } from './content/nPlusOneProblemQuestions.js';
import { OBJECT_CLASS_QUESTIONS } from './content/objectClassQuestions.js';
import { OBJECT_VS_CLASS_LOCK_QUESTIONS } from './content/objectVsClassLockQuestions.js';
import { OOP_QUESTIONS } from './content/oopQuestions.js';
import { OAUTH2_QUESTIONS } from './content/oauth2Questions.js';
import { OPTIONAL_QUESTIONS } from './content/optionalQuestions.js';
import { ORPHAN_REMOVAL_QUESTIONS } from './content/orphanRemovalQuestions.js';
import { PASSWORD_ENCODING_QUESTIONS } from './content/passwordEncodingQuestions.js';
import { PBV_QUESTIONS } from './content/pbvQuestions.js';
import { PERSISTENCE_CONTEXT_QUESTIONS } from './content/persistenceContextQuestions.js';
import { PHASER_QUESTIONS } from './content/phaserQuestions.js';
import { PRODUCER_CONSUMER_QUESTIONS } from './content/producerConsumerQuestions.js';
import { PROFILES_QUESTIONS } from './content/profilesQuestions.js';
import { PROPERTIES_VS_YAML_QUESTIONS } from './content/propertiesVsYamlQuestions.js';
import { PROXIES_QUESTIONS } from './content/proxiesQuestions.js';
import { QUALIFIER_VS_PRIMARY_QUESTIONS } from './content/qualifierPrimaryQuestions.js';
import { QUEUE_DEQUE_PART1 } from './content/queueDequePart1.js';
import { QUEUE_DEQUE_PART2 } from './content/queueDequePart2.js';
import { RBAC_QUESTIONS } from './content/rbacQuestions.js';
import { READ_WRITE_LOCK_QUESTIONS } from './content/readWriteLockQuestions.js';
import { REENTRANT_LOCK_FAIRNESS_QUESTIONS } from './content/reentrantLockFairnessQuestions.js';
import { REJECTION_GRACEFUL_SHUTDOWN_QUESTIONS } from './content/rejectionGracefulShutdownQuestions.js';
import { REST_API_DEVELOPMENT_QUESTIONS } from './content/restApiDevelopmentQuestions.js';
import { REST_VS_GRPC_QUESTIONS } from './content/restVsGrpcQuestions.js';
import { RETRY_PATTERN_QUESTIONS } from './content/retryPatternQuestions.js';
import { RUNNABLE_CALLABLE_QUESTIONS } from './content/runnableCallableQuestions.js';
import { SECURITY_CONTEXT_QUESTIONS } from './content/securityContextQuestions.js';
import { SECURITY_FILTERS_QUESTIONS } from './content/securityFiltersQuestions.js';
import { SEMAPHORE_QUESTIONS } from './content/semaphoreQuestions.js';
import { SERVICE_DECOMPOSITION_QUESTIONS } from './content/serviceDecompositionQuestions.js';
import { SERVICE_DISCOVERY_QUESTIONS } from './content/serviceDiscoveryQuestions.js';
import { SERVICE_REGISTRY_QUESTIONS } from './content/serviceRegistryQuestions.js';
import { SOLID_QUESTIONS } from './content/solidQuestions.js';
import { SPRING_AOP_QUESTIONS } from './content/springAopQuestions.js';
import { SPRING_BOOT_APPLICATION_QUESTIONS } from './content/springBootApplicationQuestions.js';
import { SPRING_BOOT_STARTERS_QUESTIONS } from './content/springBootStartersQuestions.js';
import { SPURIOUS_WAKEUPS_QUESTIONS } from './content/spuriousWakeupsQuestions.js';
import { STAMPED_LOCK_QUESTIONS } from './content/stampedLockQuestions.js';
import { STEREOTYPE_ANNOTATIONS_QUESTIONS } from './content/stereotypeAnnotationsQuestions.js';
import { STREAM_API_QUESTIONS } from './content/streamApiQuestions.js';
import { SYNCHRONIZED_METHOD_BLOCK_QUESTIONS } from './content/synchronizedMethodBlockQuestions.js';
import { SYNCHRONIZED_VS_REENTRANT_LOCK_QUESTIONS } from './content/synchronizedVsReentrantLockQuestions.js';
import { SYNCHRONIZERS_COMPARISON_QUESTIONS } from './content/synchronizersComparisonQuestions.js';
import { SYNCHRONOUS_LINKED_QUEUE_QUESTIONS } from './content/synchronousLinkedQueueQuestions.js';
import { SYNC_VS_ASYNC_COMM_QUESTIONS } from './content/syncVsAsyncCommQuestions.js';
import { STARTER_AND_FUNDAMENTAL_QUESTIONS } from './content/starterQuestions.js';
import { STRING_QUESTIONS } from './content/stringQuestions.js';
import { THREAD_CREATION_QUESTIONS } from './content/threadCreationQuestions.js';
import { THREAD_INTERRUPTION_QUESTIONS } from './content/threadInterruptionQuestions.js';
import { THREAD_LIFECYCLE_QUESTIONS } from './content/threadLifecycleQuestions.js';
import { THREAD_LOCAL_QUESTIONS } from './content/threadLocalQuestions.js';
import { THREAD_METHODS_QUESTIONS } from './content/threadMethodsQuestions.js';
import { THREAD_POOL_EXECUTOR_QUESTIONS } from './content/threadPoolExecutorQuestions.js';
import { THREAD_WAIT_NOTIFY_QUESTIONS } from './content/threadWaitNotifyQuestions.js';
import { TRANSACTION_MANAGEMENT_QUESTIONS } from './content/transactionManagementQuestions.js';
import { TRANSACTIONAL_INTERNALS_QUESTIONS } from './content/transactionalInternalsQuestions.js';
import { TX_PROPAGATION_ISOLATION_QUESTIONS } from './content/txPropagationIsolationQuestions.js';
import { TREEMAP_HASHMAP_QUESTIONS } from './content/treeMapHashMapQuestions.js';
import { VALIDATION_QUESTIONS } from './content/validationQuestions.js';
import { VIRTUAL_THREADS_QUESTIONS } from './content/virtualThreadsQuestions.js';
import { VOLATILE_KEYWORD_QUESTIONS } from './content/volatileKeywordQuestions.js';
import { WRAPPER_QUESTIONS } from './content/wrapperQuestions.js';
import type { Question } from './types.js';

const RAW_SEED_QUESTIONS: Question[] = [
  ...OOP_QUESTIONS,
  ...SOLID_QUESTIONS,
  ...PBV_QUESTIONS,
  ...STRING_QUESTIONS,
  ...IMMUTABLE_QUESTIONS,
  ...EQUALS_HASHCODE_QUESTIONS,
  ...OBJECT_CLASS_QUESTIONS,
  ...WRAPPER_QUESTIONS,
  ...EXCEPTION_QUESTIONS,
  ...CHECKED_UNCHECKED_QUESTIONS,
  ...COLLECTIONS_FRAMEWORK_PART1,
  ...COLLECTIONS_FRAMEWORK_PART2,
  ...ARRAYLIST_LINKEDLIST_QUESTIONS,
  ...HASHMAP_INTERNAL_QUESTIONS,
  ...HASHSET_INTERNAL_QUESTIONS,
  ...CONCURRENT_HASHMAP_QUESTIONS,
  ...HASHMAP_COLLISION_QUESTIONS,
  ...COMPARABLE_COMPARATOR_QUESTIONS,
  ...TREEMAP_HASHMAP_QUESTIONS,
  ...FAIL_FAST_FAIL_SAFE_QUESTIONS,
  ...QUEUE_DEQUE_PART1,
  ...QUEUE_DEQUE_PART2,
  ...LAMBDA_QUESTIONS,
  ...FUNCTIONAL_INTERFACE_QUESTIONS,
  ...STREAM_API_QUESTIONS,
  ...MAP_FLATMAP_QUESTIONS,
  ...FILTER_REDUCE_COLLECT_QUESTIONS,
  ...OPTIONAL_QUESTIONS,
  ...METHOD_REFERENCE_QUESTIONS,
  ...DEFAULT_STATIC_INTERFACE_QUESTIONS,
  ...DATE_TIME_API_QUESTIONS,
  ...JVM_ARCHITECTURE_QUESTIONS,
  ...HEAP_VS_STACK_QUESTIONS,
  ...CLASSLOADER_QUESTIONS,
  ...GARBAGE_COLLECTION_QUESTIONS,
  ...G1_GC_QUESTIONS,
  ...THREAD_CREATION_QUESTIONS,
  ...THREAD_LIFECYCLE_QUESTIONS,
  ...THREAD_METHODS_QUESTIONS,
  ...THREAD_INTERRUPTION_QUESTIONS,
  ...THREAD_WAIT_NOTIFY_QUESTIONS,
  ...PRODUCER_CONSUMER_QUESTIONS,
  ...SPURIOUS_WAKEUPS_QUESTIONS,
  ...JMM_HAPPENS_BEFORE_QUESTIONS,
  ...VOLATILE_KEYWORD_QUESTIONS,
  ...ATOMIC_CLASSES_QUESTIONS,
  ...LONG_ADDER_QUESTIONS,
  ...THREAD_LOCAL_QUESTIONS,
  ...SYNCHRONIZED_METHOD_BLOCK_QUESTIONS,
  ...OBJECT_VS_CLASS_LOCK_QUESTIONS,
  ...MONITOR_INTERNALS_QUESTIONS,
  ...LOCK_INTERFACE_QUESTIONS,
  ...REENTRANT_LOCK_FAIRNESS_QUESTIONS,
  ...READ_WRITE_LOCK_QUESTIONS,
  ...STAMPED_LOCK_QUESTIONS,
  ...SYNCHRONIZED_VS_REENTRANT_LOCK_QUESTIONS,
  ...DEADLOCK_QUESTIONS,
  ...LIVELOCK_STARVATION_QUESTIONS,
  ...EXECUTOR_SERVICE_QUESTIONS,
  ...RUNNABLE_CALLABLE_QUESTIONS,
  ...FUTURE_LIMITATIONS_QUESTIONS,
  ...THREAD_POOL_EXECUTOR_QUESTIONS,
  ...REJECTION_GRACEFUL_SHUTDOWN_QUESTIONS,
  ...COMPLETABLE_FUTURE_PIPELINES_QUESTIONS,
  ...COMPLETABLE_FUTURE_ERRORS_QUESTIONS,
  ...VIRTUAL_THREADS_QUESTIONS,
  ...SEMAPHORE_QUESTIONS,
  ...COUNT_DOWN_LATCH_QUESTIONS,
  ...CYCLIC_BARRIER_QUESTIONS,
  ...PHASER_QUESTIONS,
  ...SYNCHRONIZERS_COMPARISON_QUESTIONS,
  ...BLOCKING_QUEUE_ARRAY_QUESTIONS,
  ...SYNCHRONOUS_LINKED_QUEUE_QUESTIONS,
  ...CONCURRENT_LINKED_QUEUE_QUESTIONS,
  ...CONCURRENT_HASHMAP_OPS_QUESTIONS,
  ...COPY_ON_WRITE_COLLECTIONS_QUESTIONS,
  ...IOC_DEPENDENCY_INJECTION_QUESTIONS,
  ...BEAN_LIFECYCLE_QUESTIONS,
  ...BEAN_SCOPES_QUESTIONS,
  ...APPLICATION_CONTEXT_VS_BEAN_FACTORY_QUESTIONS,
  ...STEREOTYPE_ANNOTATIONS_QUESTIONS,
  ...AUTOWIRED_QUESTIONS,
  ...QUALIFIER_VS_PRIMARY_QUESTIONS,
  ...CONSTRUCTOR_INJECTION_QUESTIONS,
  ...CONFIGURATION_BEAN_QUESTIONS,
  ...CIRCULAR_DEPENDENCIES_QUESTIONS,
  ...SPRING_AOP_QUESTIONS,
  ...PROXIES_QUESTIONS,
  ...FILTERS_INTERCEPTORS_AOP_QUESTIONS,
  ...AUTO_CONFIGURATION_INTERNALS_QUESTIONS,
  ...SPRING_BOOT_STARTERS_QUESTIONS,
  ...SPRING_BOOT_APPLICATION_QUESTIONS,
  ...CONDITIONAL_ANNOTATIONS_QUESTIONS,
  ...PROPERTIES_VS_YAML_QUESTIONS,
  ...PROFILES_QUESTIONS,
  ...CONFIGURATION_PROPERTIES_QUESTIONS,
  ...ACTUATOR_QUESTIONS,
  ...CUSTOM_EXCEPTION_HANDLING_QUESTIONS,
  ...VALIDATION_QUESTIONS,
  ...REST_API_DEVELOPMENT_QUESTIONS,
  ...AUTHENTICATION_VS_AUTHORIZATION_QUESTIONS,
  ...JWT_AUTHENTICATION_QUESTIONS,
  ...OAUTH2_QUESTIONS,
  ...RBAC_QUESTIONS,
  ...SECURITY_FILTERS_QUESTIONS,
  ...SECURITY_CONTEXT_QUESTIONS,
  ...PASSWORD_ENCODING_QUESTIONS,
  ...CORS_AND_CSRF_QUESTIONS,
  ...ENTITY_LIFECYCLE_QUESTIONS,
  ...PERSISTENCE_CONTEXT_QUESTIONS,
  ...JPA_CACHING_QUESTIONS,
  ...LAZY_VS_EAGER_QUESTIONS,
  ...N_PLUS_ONE_PROBLEM_QUESTIONS,
  ...FETCH_JOINS_QUESTIONS,
  ...CASCADE_TYPES_QUESTIONS,
  ...ORPHAN_REMOVAL_QUESTIONS,
  ...DIRTY_CHECKING_QUESTIONS,
  ...ENTITY_RELATIONSHIPS_QUESTIONS,
  ...JPA_LOCKING_QUESTIONS,
  ...TRANSACTION_MANAGEMENT_QUESTIONS,
  ...TRANSACTIONAL_INTERNALS_QUESTIONS,
  ...TX_PROPAGATION_ISOLATION_QUESTIONS,
  ...MONOLITHIC_VS_MICROSERVICES_QUESTIONS,
  ...SERVICE_DECOMPOSITION_QUESTIONS,
  ...API_GATEWAY_QUESTIONS,
  ...SERVICE_DISCOVERY_QUESTIONS,
  ...INTER_SERVICE_COMM_QUESTIONS,
  ...REST_VS_GRPC_QUESTIONS,
  ...SYNC_VS_ASYNC_COMM_QUESTIONS,
  ...SERVICE_REGISTRY_QUESTIONS,
  ...LOAD_BALANCING_QUESTIONS,
  ...EVENT_DRIVEN_ARCH_QUESTIONS,
  ...EVENTUAL_CONSISTENCY_QUESTIONS,
  ...CQRS_QUESTIONS,
  ...API_VERSIONING_QUESTIONS,
  ...CIRCUIT_BREAKER_QUESTIONS,
  ...RETRY_PATTERN_QUESTIONS,
  ...STARTER_AND_FUNDAMENTAL_QUESTIONS,
];

/** Ensure every Scenario-prefixed question carries the 'Scenario' tag for UI filtering, badges, and Sheet sync. */
export const SEED_QUESTIONS: Question[] = RAW_SEED_QUESTIONS.map((item) => {
  const isScenario =
    item.tags.some((t) => t.toLowerCase() === 'scenario') ||
    /^\s*scenario\s*:/i.test(item.question);
  if (isScenario && !item.tags.some((t) => t.toLowerCase() === 'scenario')) {
    return { ...item, tags: ['Scenario', ...item.tags] };
  }
  return item;
});
