#include <cstdio>
#include <vector>
#include <queue>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<std::pair<long long,long long>>v(n);for(auto&p:v)scanf("%lld %lld",&p.second,&p.first);std::sort(v.begin(),v.end());std::priority_queue<long long>pq;long long T=0;
for(auto&p:v){pq.push(p.second);T+=p.second;if(T>p.first){T-=pq.top();pq.pop();}}printf("%d\n",(int)pq.size());}
