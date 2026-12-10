#include <cstdio>
#include <queue>
#include <vector>
#include <functional>
int main(){int n;scanf("%d",&n);std::priority_queue<long long>lo;std::priority_queue<long long,std::vector<long long>,std::greater<long long>>hi;
for(int i=0;i<n;i++){long long x;scanf("%lld",&x);if(lo.empty()||x<=lo.top())lo.push(x);else hi.push(x);if(lo.size()>hi.size()+1){hi.push(lo.top());lo.pop();}else if(hi.size()>lo.size()){lo.push(hi.top());hi.pop();}printf("%lld ",lo.top());}puts("");}
