#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);std::sort(a.begin(),a.end());
printf("%lld\n",std::max(a[n-1]*a[n-2]*a[n-3],a[0]*a[1]*a[n-1]));}
