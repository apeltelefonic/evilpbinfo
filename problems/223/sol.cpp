#include <cstdio>
#include <vector>
#include <algorithm>
struct F{long long a,b;};
int main(){int n;scanf("%d",&n);std::vector<F>v(n);for(auto&f:v)scanf("%lld %lld",&f.a,&f.b);std::stable_sort(v.begin(),v.end(),[](const F&x,const F&y){return x.a*y.b<y.a*x.b;});for(auto&f:v)printf("%lld/%lld ",f.a,f.b);puts("");}
