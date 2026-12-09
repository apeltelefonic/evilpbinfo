#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){string s;cin>>s;string a=s;sort(a.rbegin(),a.rend());string b=s;sort(b.begin(),b.end());int i=0;while(b[i]=='0')i++;swap(b[0],b[i]);cout<<a<<' '<<b<<"\n";}
