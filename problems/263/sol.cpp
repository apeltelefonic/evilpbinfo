#include <cstdio>
#include <queue>
int main(){int q;scanf("%d",&q);std::priority_queue<long long>pq;while(q--){int o;scanf("%d",&o);if(o==1){long long x;scanf("%lld",&x);pq.push(x);}else if(o==2){if(!pq.empty())pq.pop();}else{if(pq.empty())puts("GOL");else printf("%lld\n",pq.top());}}}
