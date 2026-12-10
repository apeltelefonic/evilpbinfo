#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);std::nth_element(a.begin(),a.begin()+n/2,a.end());printf("%lld\n",a[n/2]);}
