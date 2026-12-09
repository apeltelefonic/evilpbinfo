#include <bits/stdc++.h>
using namespace std;
int main(){int n,m;scanf("%d",&n);vector<long long>a(n);for(auto&x:a)scanf("%lld",&x);scanf("%d",&m);vector<long long>b(m);for(auto&x:b)scanf("%lld",&x);int i=0,j=0;string o;while(i<n||j<m){long long v=(j>=m||(i<n&&a[i]<=b[j]))?a[i++]:b[j++];if(!o.empty())o+=' ';o+=to_string(v);}puts(o.c_str());}
