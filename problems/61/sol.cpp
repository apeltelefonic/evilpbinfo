#include <bits/stdc++.h>
using namespace std;
int main(){int n;long long k;scanf("%d %lld",&n,&k);vector<vector<int>>a(n,vector<int>(n));for(auto&r:a)for(auto&x:r)scanf("%d",&x);for(int s=0;s<k%4;s++){vector<vector<int>>b(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)b[j][n-1-i]=a[i][j];a=b;}
string o;for(int i=0;i<n;i++){for(int j=0;j<n;j++){if(j)o+=' ';o+=to_string(a[i][j]);}o+='\n';}fputs(o.c_str(),stdout);}
