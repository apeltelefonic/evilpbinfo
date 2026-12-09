#include <bits/stdc++.h>
using namespace std;
int main(){ string s; cin>>s; int n=s.size(); string r(s.rbegin(),s.rend()); string t=r+"#"+s; vector<int> p(t.size(),0);
 for(size_t i=1;i<t.size();i++){ int j=p[i-1]; while(j&&t[i]!=t[j]) j=p[j-1]; if(t[i]==t[j]) j++; p[i]=j; }
 int L=p.back(); string add=s.substr(0,n-L); reverse(add.begin(),add.end()); printf("%d\n%s\n",n-L,(s+add).c_str()); }
