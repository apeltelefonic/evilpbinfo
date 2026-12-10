#include <cstdio>
#include <queue>
#include <vector>
#include <functional>
typedef std::pair<long long,int> P;
int main(){int k;scanf("%d",&k);std::vector<std::vector<long long>>a(k);for(auto&l:a){int L;scanf("%d",&L);l.resize(L);for(auto&x:l)scanf("%lld",&x);}
std::priority_queue<P,std::vector<P>,std::greater<P>>pq;std::vector<int>pos(k,0);for(int i=0;i<k;i++)pq.push({a[i][0],i});
while(!pq.empty()){auto [v,i]=pq.top();pq.pop();printf("%lld ",v);if(++pos[i]<(int)a[i].size())pq.push({a[i][pos[i]],i});}puts("");}
