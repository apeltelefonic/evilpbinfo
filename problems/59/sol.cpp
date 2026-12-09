#include <bits/stdc++.h>
using namespace std;
int main(){int n,m;scanf("%d %d",&n,&m);vector<vector<int>>a(n,vector<int>(m));for(auto&r:a)for(auto&x:r)scanf("%d",&x);int t=0,b=n-1,l=0,r=m-1;string o;auto P=[&](int v){if(!o.empty())o+=' ';o+=to_string(v);};
while(t<=b&&l<=r){for(int j=l;j<=r;j++)P(a[t][j]);for(int i=t+1;i<=b;i++)P(a[i][r]);if(t<b)for(int j=r-1;j>=l;j--)P(a[b][j]);if(l<r)for(int i=b-1;i>t;i--)P(a[i][l]);t++;b--;l++;r--;}puts(o.c_str());}
