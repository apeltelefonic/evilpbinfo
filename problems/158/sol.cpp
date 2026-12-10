#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<long long>e,o;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);(x&1?o:e).push_back(x);}
std::sort(e.begin(),e.end());std::sort(o.rbegin(),o.rend());for(auto x:e)printf("%lld ",x);for(auto x:o)printf("%lld ",x);puts("");}
