#include <cstdio>
#include <queue>
#include <vector>
#include <functional>
int main(){int n,k;scanf("%d %d",&n,&k);std::priority_queue<long long,std::vector<long long>,std::greater<long long>>pq;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);pq.push(x);if((int)pq.size()>k)pq.pop();printf("%lld ",(int)pq.size()<k?-1LL:pq.top());}puts("");}
