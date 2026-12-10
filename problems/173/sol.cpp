#include <cstdio>
#include <vector>
using V=std::vector<long long>;
V rd(){int n;scanf("%d",&n);V a(n);for(auto&x:a)scanf("%lld",&x);return a;}
V mg(const V&a,const V&b){V c;size_t i=0,j=0;while(i<a.size()||j<b.size())c.push_back(j>=b.size()||(i<a.size()&&a[i]<=b[j])?a[i++]:b[j++]);return c;}
int main(){V a=rd(),b=rd(),c=rd();for(auto x:mg(mg(a,b),c))printf("%lld ",x);puts("");}
