#include <bits/stdc++.h>
using namespace std;
int main(){ int n,k; scanf("%d %d",&n,&k); vector<long long> a(n); for(auto&x:a) scanf("%lld",&x); deque<int> d; string o;
 for(int i=0;i<n;i++){ while(!d.empty()&&a[d.back()]<=a[i]) d.pop_back(); d.push_back(i); if(d.front()<=i-k) d.pop_front(); if(i>=k-1){ o+=to_string(a[d.front()]); o+=i+1<n?' ':'\n'; } } fputs(o.c_str(),stdout); }
