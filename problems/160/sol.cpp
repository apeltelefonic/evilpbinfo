#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,q;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);std::sort(a.begin(),a.end());scanf("%d",&q);
while(q--){long long x;scanf("%lld",&x);printf("%d ",(int)(std::upper_bound(a.begin(),a.end(),x)-a.begin()));}puts("");}
