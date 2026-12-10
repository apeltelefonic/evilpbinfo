#include <cstdio>
#include <queue>
#include <vector>
#include <functional>
int main(){int n;scanf("%d",&n);std::priority_queue<long long,std::vector<long long>,std::greater<long long>>pq;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);pq.push(x);}long long c=0;
while(pq.size()>1){long long a=pq.top();pq.pop();long long b=pq.top();pq.pop();c+=a+b;pq.push(a+b);}printf("%lld\n",c);}
