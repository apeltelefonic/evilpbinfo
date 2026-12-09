#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);string o;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);long long s=(long long)sqrtl((long double)x);while(s*s>x)s--;while((s+1)*(s+1)<=x)s++;if(i)o+=' ';o+=to_string(x);if(s*s==x){o+=' ';o+=to_string(s);}}puts(o.c_str());}
