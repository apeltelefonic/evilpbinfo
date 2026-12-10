#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,q;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);scanf("%d",&q);while(q--){long long x;scanf("%lld",&x);auto p=std::equal_range(a.begin(),a.end(),x);printf("%d ",(int)(p.second-p.first));}puts("");}
