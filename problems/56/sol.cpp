#include <bits/stdc++.h>
using namespace std;
int main(){int n;scanf("%d",&n);vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);long long M=*max_element(a.begin(),a.end());string o;for(auto x:a)if(x!=M){if(!o.empty())o+=' ';o+=to_string(x);}puts(o.empty()?"GOL":o.c_str());}
